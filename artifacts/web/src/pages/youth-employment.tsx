import { AppLayout } from "@/components/layout/AppLayout"
import { useListYouthEmploymentRecords, getListYouthEmploymentRecordsQueryKey, useCreateYouthEmploymentRecord, useUpdateYouthEmploymentRecord, useGetCurrentUser } from "@workspace/api-client-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { useState } from "react"
import { Search, GraduationCap } from "lucide-react"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useQueryClient } from "@tanstack/react-query"
import { useToast } from "@/hooks/use-toast"
import { formatDate } from "@/lib/utils"

export default function YouthEmployment() {
  const { data: records, isLoading } = useListYouthEmploymentRecords({ query: { queryKey: getListYouthEmploymentRecordsQueryKey() }})
  const { data: user } = useGetCurrentUser()
  const isAdmin = user?.role === 'admin'
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  const filteredRecords = records?.filter(r => {
    const matchSearch = (r.program ?? "").toLowerCase().includes(search.toLowerCase()) || (r.placementCompany ?? "").toLowerCase().includes(search.toLowerCase())
    const matchStatus = statusFilter === "all" || r.status === statusFilter
    return matchSearch && matchStatus
  }) || []

  return (
    <AppLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Youth Placement</h1>
          <p className="text-muted-foreground mt-1">Manage youth employment and placement records.</p>
        </div>
        {isAdmin && <AddRecordDialog />}
      </div>

      <div className="flex flex-wrap gap-3 items-center mb-6">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search program or employer..." 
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
            <SelectItem value="enrolled">Enrolled</SelectItem>
            <SelectItem value="training">Training</SelectItem>
            <SelectItem value="placed">Placed</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="border rounded-lg bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User ID</TableHead>
              <TableHead>Program</TableHead>
              <TableHead>Placement Company</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Started</TableHead>
              {isAdmin && <TableHead className="text-right">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={isAdmin ? 6 : 5} className="h-24 text-center">Loading...</TableCell></TableRow>
            ) : filteredRecords.length === 0 ? (
              <TableRow><TableCell colSpan={isAdmin ? 6 : 5} className="h-24 text-center text-muted-foreground">No records found.</TableCell></TableRow>
            ) : (
              filteredRecords.map(record => (
                <TableRow key={record.id}>
                  <TableCell className="font-mono text-muted-foreground">#{record.userId}</TableCell>
                  <TableCell className="font-medium">{record.program}</TableCell>
                  <TableCell>{record.placementCompany || <span className="text-muted-foreground italic">None</span>}</TableCell>
                  <TableCell>
                    <Badge variant={record.status === 'placed' || record.status === 'completed' ? 'default' : 'secondary'} className="capitalize">
                      {record.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(record.createdAt)}</TableCell>
                  {isAdmin && (
                    <TableCell className="text-right">
                      <UpdateRecordStatus record={record} />
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </AppLayout>
  )
}

function UpdateRecordStatus({ record }: { record: any }) {
  const update = useUpdateYouthEmploymentRecord()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const setStatus = (status: any) => {
    update.mutate({ id: record.id, data: { status } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListYouthEmploymentRecordsQueryKey() })
        toast({ title: "Status updated" })
      }
    })
  }

  return (
    <Select value={record.status} onValueChange={setStatus}>
      <SelectTrigger className="w-[130px] h-8 text-xs ml-auto">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="enrolled">Enrolled</SelectItem>
        <SelectItem value="training">Training</SelectItem>
        <SelectItem value="placed">Placed</SelectItem>
        <SelectItem value="completed">Completed</SelectItem>
      </SelectContent>
    </Select>
  )
}

const recordSchema = z.object({
  program: z.string().min(1, "Program is required"),
  placementCompany: z.string().optional(),
})

function AddRecordDialog() {
  const [open, setOpen] = useState(false)
  const create = useCreateYouthEmploymentRecord()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const form = useForm<z.infer<typeof recordSchema>>({
    resolver: zodResolver(recordSchema),
    defaultValues: { program: "", placementCompany: "" }
  })

  function onSubmit(values: z.infer<typeof recordSchema>) {
    create.mutate({ data: { program: values.program, placementCompany: values.placementCompany || undefined } }, {
      onSuccess: () => {
        toast({ title: "Record added" })
        queryClient.invalidateQueries({ queryKey: getListYouthEmploymentRecordsQueryKey() })
        setOpen(false)
        form.reset()
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button><GraduationCap className="w-4 h-4 mr-2" /> Add Record</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New Youth Placement</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField control={form.control} name="program" render={({ field }) => (
              <FormItem>
                <FormLabel>Program / Track</FormLabel>
                <FormControl><Input placeholder="IT Infrastructure Training" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )}/>
            <FormField control={form.control} name="placementCompany" render={({ field }) => (
              <FormItem>
                <FormLabel>Placement Company (Optional)</FormLabel>
                <FormControl><Input placeholder="TechCorp Gambia" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )}/>
            <Button type="submit" disabled={create.isPending} className="w-full">
              Add Record
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}