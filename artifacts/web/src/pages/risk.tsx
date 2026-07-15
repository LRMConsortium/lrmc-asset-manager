import { AppLayout } from "@/components/layout/AppLayout"
import { useListRiskEvents, getListRiskEventsQueryKey, useUpdateRiskEvent, useGetCurrentUser } from "@workspace/api-client-react"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState } from "react"
import { Search, AlertTriangle } from "lucide-react"
import { useQueryClient } from "@tanstack/react-query"
import { useToast } from "@/hooks/use-toast"
import { formatDate } from "@/lib/utils"

export default function Risk() {
  const { data: user } = useGetCurrentUser()
  const isAdmin = user?.role === 'admin'
  const { data: events, isLoading } = useListRiskEvents({ query: { queryKey: getListRiskEventsQueryKey() }})
  const [search, setSearch] = useState("")
  const [severityFilter, setSeverityFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")

  const filteredEvents = events?.filter(e => {
    const matchSearch = e.description.toLowerCase().includes(search.toLowerCase())
    const matchSeverity = severityFilter === "all" || e.severity === severityFilter
    const matchStatus = statusFilter === "all" || e.status === statusFilter
    return matchSearch && matchSeverity && matchStatus
  }) || []

  if (!isAdmin) {
    return <AppLayout><div className="p-8 text-center text-muted-foreground">Admin access required.</div></AppLayout>
  }

  return (
    <AppLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Risk Management</h1>
          <p className="text-muted-foreground mt-1">Track and mitigate institutional risk events.</p>
        </div>
      </div>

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
        <Select value={severityFilter} onValueChange={setSeverityFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Severity" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Severities</SelectItem>
            <SelectItem value="low">Low</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="monitoring">Monitoring</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="border rounded-lg bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Severity</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={6} className="h-24 text-center">Loading...</TableCell></TableRow>
            ) : filteredEvents.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="h-24 text-center text-muted-foreground">No risk events found.</TableCell></TableRow>
            ) : (
              filteredEvents.map(event => (
                <RiskEventRow key={event.id} event={event} />
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </AppLayout>
  )
}

function RiskEventRow({ event }: { event: any }) {
  const update = useUpdateRiskEvent()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const setStatus = (status: any) => {
    update.mutate({ id: event.id, data: { status } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListRiskEventsQueryKey() })
        toast({ title: "Risk status updated" })
      }
    })
  }

  const severityColors: Record<string, string> = {
    critical: "bg-destructive text-destructive-foreground",
    high: "bg-amber-500 text-amber-950",
    medium: "bg-yellow-200 text-yellow-800",
    low: "bg-muted text-muted-foreground",
  }

  return (
    <TableRow>
      <TableCell className="font-mono text-muted-foreground text-xs">#{event.id}</TableCell>
      <TableCell>
        <Badge variant="secondary" className={`${severityColors[event.severity]} uppercase text-[10px]`}>
          {event.severity}
        </Badge>
      </TableCell>
      <TableCell className="capitalize font-medium">{event.category}</TableCell>
      <TableCell className="max-w-[300px] truncate" title={event.description}>{event.description}</TableCell>
      <TableCell className="text-muted-foreground text-sm">{formatDate(event.createdAt)}</TableCell>
      <TableCell className="text-right">
        <Select value={event.status} onValueChange={setStatus}>
          <SelectTrigger className="w-[120px] h-8 text-xs ml-auto">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="monitoring">Monitoring</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
          </SelectContent>
        </Select>
      </TableCell>
    </TableRow>
  )
}