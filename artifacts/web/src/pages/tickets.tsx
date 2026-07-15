import { AppLayout } from "@/components/layout/AppLayout"
import { useListInternalTickets, getListInternalTicketsQueryKey, useCreateInternalTicket, useUpdateInternalTicket, useGetCurrentUser } from "@workspace/api-client-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Textarea } from "@/components/ui/textarea"
import { useState } from "react"
import { Search, Ticket as TicketIcon } from "lucide-react"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useQueryClient } from "@tanstack/react-query"
import { useToast } from "@/hooks/use-toast"
import { formatDate } from "@/lib/utils"

export default function Tickets() {
  const { data: tickets, isLoading } = useListInternalTickets({ query: { queryKey: getListInternalTicketsQueryKey() }})
  const { data: user } = useGetCurrentUser()
  const isAdmin = user?.role === 'admin'
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [priorityFilter, setPriorityFilter] = useState("all")

  const filteredTickets = tickets?.filter(t => {
    const matchSearch = t.subject.toLowerCase().includes(search.toLowerCase())
    const matchStatus = statusFilter === "all" || t.status === statusFilter
    const matchPriority = priorityFilter === "all" || t.priority === priorityFilter
    return matchSearch && matchStatus && matchPriority
  }) || []

  return (
    <AppLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Support Tickets</h1>
          <p className="text-muted-foreground mt-1">Issue tracking and resolution system.</p>
        </div>
        <NewTicketDialog />
      </div>

      <div className="flex flex-wrap gap-3 items-center mb-6">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search tickets..." 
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
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
            <SelectItem value="closed">Closed</SelectItem>
          </SelectContent>
        </Select>
        <Select value={priorityFilter} onValueChange={setPriorityFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priorities</SelectItem>
            <SelectItem value="low">Low</SelectItem>
            <SelectItem value="normal">Normal</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="urgent">Urgent</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-4 animate-pulse"><div className="h-32 bg-muted rounded-xl"></div></div>
      ) : (
        <div className="space-y-4">
          {filteredTickets.map(ticket => (
            <TicketCard key={ticket.id} ticket={ticket} isAdmin={isAdmin} />
          ))}
          {filteredTickets.length === 0 && (
            <div className="py-12 text-center text-muted-foreground border rounded-lg bg-card">
              No tickets found.
            </div>
          )}
        </div>
      )}
    </AppLayout>
  )
}

function TicketCard({ ticket, isAdmin }: { ticket: any, isAdmin: boolean }) {
  const update = useUpdateInternalTicket()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const handleStatus = (status: any) => {
    update.mutate({ id: ticket.id, data: { status } }, {
      onSuccess: () => {
        toast({ title: "Ticket updated" })
        queryClient.invalidateQueries({ queryKey: getListInternalTicketsQueryKey() })
      }
    })
  }

  const priorityColors: Record<string, string> = {
    low: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    normal: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
    high: "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
    urgent: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
  }

  return (
    <Card className="overflow-hidden border-l-4" style={{ borderLeftColor: ticket.status === 'open' ? 'var(--color-primary)' : 'var(--color-muted)' }}>
      <CardContent className="p-0">
        <div className="flex flex-col sm:flex-row">
          <div className="p-5 flex-1 relative">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline" className="uppercase text-[10px]">{ticket.status.replace('_', ' ')}</Badge>
              <Badge variant="secondary" className={`uppercase text-[10px] ${priorityColors[ticket.priority]}`}>{ticket.priority}</Badge>
              <span className="text-xs text-muted-foreground ml-auto">{formatDate(ticket.createdAt)}</span>
            </div>
            <h3 className="text-lg font-bold mb-1">#{ticket.id} {ticket.subject}</h3>
            <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{ticket.description}</p>
            <div className="text-xs font-medium text-muted-foreground">Department: <span className="capitalize">{ticket.department}</span></div>
          </div>
          {isAdmin && ticket.status !== 'closed' && (
            <div className="bg-muted/30 p-4 sm:w-48 flex flex-col justify-center gap-2 border-l">
              {ticket.status !== 'resolved' && (
                <Button size="sm" onClick={() => handleStatus('resolved')} className="w-full">Mark Resolved</Button>
              )}
              <Button size="sm" variant="outline" onClick={() => handleStatus('closed')} className="w-full">Close Ticket</Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

const ticketSchema = z.object({
  department: z.string().min(1),
  subject: z.string().min(1),
  description: z.string().min(1),
  priority: z.enum(["low", "normal", "high", "urgent"])
})

function NewTicketDialog() {
  const [open, setOpen] = useState(false)
  const create = useCreateInternalTicket()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const form = useForm<z.infer<typeof ticketSchema>>({
    resolver: zodResolver(ticketSchema),
    defaultValues: { department: "general", subject: "", description: "", priority: "normal" }
  })

  function onSubmit(values: z.infer<typeof ticketSchema>) {
    create.mutate({ data: values }, {
      onSuccess: () => {
        toast({ title: "Ticket created" })
        queryClient.invalidateQueries({ queryKey: getListInternalTicketsQueryKey() })
        setOpen(false)
        form.reset()
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button><TicketIcon className="w-4 h-4 mr-2" /> New Ticket</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Support Ticket</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField control={form.control} name="department" render={({ field }) => (
                <FormItem><FormLabel>Department</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="general">General</SelectItem>
                      <SelectItem value="finance">Finance</SelectItem>
                      <SelectItem value="legal">Legal/Compliance</SelectItem>
                      <SelectItem value="technical">Technical Support</SelectItem>
                    </SelectContent>
                  </Select>
                <FormMessage/></FormItem>
              )}/>
              <FormField control={form.control} name="priority" render={({ field }) => (
                <FormItem><FormLabel>Priority</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                <FormMessage/></FormItem>
              )}/>
            </div>
            <FormField control={form.control} name="subject" render={({ field }) => (
              <FormItem>
                <FormLabel>Subject</FormLabel>
                <FormControl><Input placeholder="Brief description of the issue" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )}/>
            <FormField control={form.control} name="description" render={({ field }) => (
              <FormItem>
                <FormLabel>Details</FormLabel>
                <FormControl><Textarea rows={4} placeholder="Provide as much detail as possible..." {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )}/>
            <Button type="submit" disabled={create.isPending} className="w-full">
              Submit Ticket
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}