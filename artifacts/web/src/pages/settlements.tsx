import { AppLayout } from "@/components/layout/AppLayout"
import { useListSettlementObligations, getListSettlementObligationsQueryKey, useUpdateSettlementObligation, useGetCurrentUser } from "@workspace/api-client-react"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useState } from "react"
import { Search, FileText } from "lucide-react"
import { useQueryClient } from "@tanstack/react-query"
import { useToast } from "@/hooks/use-toast"
import { formatUSD, formatDate } from "@/lib/utils"

export default function Settlements() {
  const { data: user } = useGetCurrentUser()
  const isAdmin = user?.role === 'admin'
  const { data: settlements, isLoading } = useListSettlementObligations({ query: { queryKey: getListSettlementObligationsQueryKey() }})
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  const filteredSettlements = settlements?.filter(s => {
    const matchSearch = s.description.toLowerCase().includes(search.toLowerCase())
    const matchStatus = statusFilter === "all" || s.status === statusFilter
    return matchSearch && matchStatus
  }) || []

  const totalPending = settlements?.filter(s => s.status === 'pending' || s.status === 'overdue')
    .reduce((sum, s) => sum + s.amountCents, 0) || 0

  if (!isAdmin) {
    return <AppLayout><div className="p-8 text-center text-muted-foreground">Admin access required.</div></AppLayout>
  }

  return (
    <AppLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Settlements</h1>
          <p className="text-muted-foreground mt-1">Pending obligations and clearing operations.</p>
        </div>
      </div>

      <Card className="mb-8 bg-card">
        <CardContent className="p-6 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">Total Outstanding Obligations</p>
            <p className="text-3xl font-serif font-bold text-destructive">{formatUSD(totalPending)}</p>
          </div>
          <div className="h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center">
            <FileText className="h-6 w-6 text-destructive" />
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-3 items-center mb-6">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search description..." 
            value={search} 
            onChange={e => setSearch(e.target.value)}
            className="pl-9 w-full sm:w-64"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="settled">Settled</SelectItem>
            <SelectItem value="overdue">Overdue</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="border rounded-lg bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={6} className="h-24 text-center">Loading...</TableCell></TableRow>
            ) : filteredSettlements.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="h-24 text-center text-muted-foreground">No settlement obligations found.</TableCell></TableRow>
            ) : (
              filteredSettlements.map(settlement => (
                <SettlementRow key={settlement.id} settlement={settlement} />
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </AppLayout>
  )
}

function SettlementRow({ settlement }: { settlement: any }) {
  const update = useUpdateSettlementObligation()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const markSettled = () => {
    update.mutate({ id: settlement.id, data: { status: 'settled' } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListSettlementObligationsQueryKey() })
        toast({ title: "Obligation settled" })
      }
    })
  }

  const isOverdue = settlement.status === 'overdue'

  return (
    <TableRow>
      <TableCell className="font-mono text-muted-foreground text-xs">#{settlement.id}</TableCell>
      <TableCell className="font-medium">{settlement.description}</TableCell>
      <TableCell className={isOverdue ? "text-destructive font-semibold" : "text-muted-foreground"}>
        {formatDate(settlement.dueDate)}
      </TableCell>
      <TableCell className="text-right font-mono font-medium">
        {formatUSD(settlement.amountCents)}
      </TableCell>
      <TableCell className="text-center">
        <Badge variant={settlement.status === 'settled' ? 'default' : settlement.status === 'overdue' ? 'destructive' : 'secondary'} className="uppercase text-[10px]">
          {settlement.status}
        </Badge>
      </TableCell>
      <TableCell className="text-right">
        {settlement.status !== 'settled' && (
          <Button size="sm" onClick={markSettled} disabled={update.isPending} variant="outline" className="border-emerald-600 text-emerald-600 hover:bg-emerald-50">
            Mark Settled
          </Button>
        )}
      </TableCell>
    </TableRow>
  )
}