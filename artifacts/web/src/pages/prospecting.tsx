import { AppLayout } from "@/components/layout/AppLayout"
import { useListProspectLeads, getListProspectLeadsQueryKey, useCreateProspectLead, useUpdateProspectLead, useGetCurrentUser } from "@workspace/api-client-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Textarea } from "@/components/ui/textarea"
import { useState } from "react"
import { Search, UserPlus, Phone, Briefcase, Mail } from "lucide-react"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useQueryClient } from "@tanstack/react-query"
import { useToast } from "@/hooks/use-toast"
import { formatDate } from "@/lib/utils"

export default function Prospecting() {
  const { data: user } = useGetCurrentUser()
  const isAdmin = user?.role === 'admin'
  const { data: leads, isLoading } = useListProspectLeads({ query: { queryKey: getListProspectLeadsQueryKey() }})
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  const filteredLeads = leads?.filter(l => {
    const matchSearch = l.name.toLowerCase().includes(search.toLowerCase()) || (l.sector ?? "").toLowerCase().includes(search.toLowerCase())
    const matchStatus = statusFilter === "all" || l.status === statusFilter
    return matchSearch && matchStatus
  }) || []

  // Ensure non-admins don't see this page content, although AppLayout nav handles this, good to be safe.
  if (!isAdmin) {
    return <AppLayout><div className="p-8 text-center text-muted-foreground">Admin access required.</div></AppLayout>
  }

  return (
    <AppLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Prospecting CRM</h1>
          <p className="text-muted-foreground mt-1">Business prospect and lead pipeline.</p>
        </div>
        <AddLeadDialog />
      </div>

      <div className="flex flex-wrap gap-3 items-center mb-6">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search name or sector..." 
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
            <SelectItem value="new">New</SelectItem>
            <SelectItem value="contacted">Contacted</SelectItem>
            <SelectItem value="qualified">Qualified</SelectItem>
            <SelectItem value="converted">Converted</SelectItem>
            <SelectItem value="lost">Lost</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[1,2,3].map(i => <div key={i} className="h-48 bg-muted rounded-xl"></div>)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLeads.map(lead => (
            <LeadCard key={lead.id} lead={lead} />
          ))}
          {filteredLeads.length === 0 && (
            <div className="col-span-full py-12 text-center text-muted-foreground border rounded-lg bg-card">
              No leads found.
            </div>
          )}
        </div>
      )}
    </AppLayout>
  )
}

function LeadCard({ lead }: { lead: any }) {
  const update = useUpdateProspectLead()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const setStatus = (status: any) => {
    update.mutate({ id: lead.id, data: { status } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListProspectLeadsQueryKey() })
        toast({ title: "Status updated" })
      }
    })
  }

  const statusColors: Record<string, string> = {
    new: "bg-blue-100 text-blue-700",
    contacted: "bg-amber-100 text-amber-700",
    qualified: "bg-purple-100 text-purple-700",
    converted: "bg-emerald-100 text-emerald-700",
    lost: "bg-slate-100 text-slate-700",
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-5">
        <div className="flex justify-between items-start mb-3">
          <h3 className="font-bold text-lg leading-tight">{lead.name}</h3>
          <Badge className={`${statusColors[lead.status]} border-none hover:${statusColors[lead.status]} uppercase text-[10px]`}>
            {lead.status}
          </Badge>
        </div>
        <div className="space-y-2 mb-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2"><Phone className="h-3 w-3" /> {lead.contact}</div>
          <div className="flex items-center gap-2"><Briefcase className="h-3 w-3" /> {lead.sector}</div>
        </div>
        {lead.notes && (
          <p className="text-sm bg-muted/50 p-3 rounded-md mb-4 line-clamp-2 italic text-muted-foreground border">
            "{lead.notes}"
          </p>
        )}
        <div className="flex items-center justify-between mt-auto pt-4 border-t">
          <span className="text-xs text-muted-foreground">{formatDate(lead.createdAt)}</span>
          <Select value={lead.status} onValueChange={setStatus}>
            <SelectTrigger className="w-[120px] h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="contacted">Contacted</SelectItem>
              <SelectItem value="qualified">Qualified</SelectItem>
              <SelectItem value="converted">Converted</SelectItem>
              <SelectItem value="lost">Lost</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  )
}

const leadSchema = z.object({
  name: z.string().min(1, "Name is required"),
  contact: z.string().min(1, "Contact is required"),
  sector: z.string().min(1, "Sector is required"),
  notes: z.string().optional(),
})

function AddLeadDialog() {
  const [open, setOpen] = useState(false)
  const create = useCreateProspectLead()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const form = useForm<z.infer<typeof leadSchema>>({
    resolver: zodResolver(leadSchema),
    defaultValues: { name: "", contact: "", sector: "", notes: "" }
  })

  function onSubmit(values: z.infer<typeof leadSchema>) {
    create.mutate({ data: { ...values, notes: values.notes || undefined } }, {
      onSuccess: () => {
        toast({ title: "Lead added" })
        queryClient.invalidateQueries({ queryKey: getListProspectLeadsQueryKey() })
        setOpen(false)
        form.reset()
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button><UserPlus className="w-4 h-4 mr-2" /> Add Lead</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New Prospect Lead</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField control={form.control} name="name" render={({ field }) => (
              <FormItem>
                <FormLabel>Name / Company</FormLabel>
                <FormControl><Input placeholder="John Doe Logistics" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )}/>
            <div className="grid grid-cols-2 gap-4">
              <FormField control={form.control} name="contact" render={({ field }) => (
                <FormItem>
                  <FormLabel>Contact Info</FormLabel>
                  <FormControl><Input placeholder="Email or phone" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}/>
              <FormField control={form.control} name="sector" render={({ field }) => (
                <FormItem>
                  <FormLabel>Sector</FormLabel>
                  <FormControl><Input placeholder="Real Estate" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}/>
            </div>
            <FormField control={form.control} name="notes" render={({ field }) => (
              <FormItem>
                <FormLabel>Notes (Optional)</FormLabel>
                <FormControl><Textarea rows={3} placeholder="Initial meeting summary..." {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )}/>
            <Button type="submit" disabled={create.isPending} className="w-full">
              Save Lead
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}