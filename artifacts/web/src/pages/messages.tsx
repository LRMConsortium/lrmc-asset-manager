import { AppLayout } from "@/components/layout/AppLayout"
import { useListInternalMessages, getListInternalMessagesQueryKey, useCreateInternalMessage, useGetCurrentUser } from "@workspace/api-client-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Textarea } from "@/components/ui/textarea"
import { useState } from "react"
import { Search, Mail, Send } from "lucide-react"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useQueryClient } from "@tanstack/react-query"
import { useToast } from "@/hooks/use-toast"
import { formatDate } from "@/lib/utils"

export default function Messages() {
  const { data: messages, isLoading } = useListInternalMessages({ query: { queryKey: getListInternalMessagesQueryKey() }})
  const { data: user } = useGetCurrentUser()
  const [search, setSearch] = useState("")

  const filteredMessages = messages?.filter(m => m.subject.toLowerCase().includes(search.toLowerCase())) || []

  return (
    <AppLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Messages</h1>
          <p className="text-muted-foreground mt-1">Consortium member-to-member communication.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by subject..." 
              value={search} 
              onChange={e => setSearch(e.target.value)}
              className="pl-9 w-64"
            />
          </div>
          <ComposeDialog />
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4 animate-pulse"><div className="h-32 bg-muted rounded-xl"></div></div>
      ) : (
        <div className="space-y-4">
          {filteredMessages.map(msg => {
            const isUnread = !msg.readAt && msg.recipientId === user?.id
            return (
              <Card key={msg.id} className={`overflow-hidden transition-colors hover:border-primary/50 ${isUnread ? 'bg-primary/5 border-primary/20' : ''}`}>
                <CardContent className="p-4 sm:p-6 flex gap-4">
                  <div className="hidden sm:flex bg-muted/50 h-12 w-12 rounded-full items-center justify-center shrink-0">
                    <Mail className={`h-5 w-5 ${isUnread ? 'text-primary' : 'text-muted-foreground'}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-4 mb-1">
                      <h3 className={`text-lg truncate ${isUnread ? 'font-bold' : 'font-semibold'}`}>
                        {msg.subject}
                      </h3>
                      <span className="text-xs text-muted-foreground whitespace-nowrap shrink-0">
                        {formatDate(msg.createdAt)}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground mb-2 flex gap-4">
                      <span>From: #{msg.senderId}</span>
                      <span>To: #{msg.recipientId}</span>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {msg.body}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )
          })}
          {filteredMessages.length === 0 && (
            <div className="py-12 text-center text-muted-foreground border rounded-lg bg-card">
              No messages found.
            </div>
          )}
        </div>
      )}
    </AppLayout>
  )
}

const composeSchema = z.object({
  recipientId: z.coerce.number().min(1, "Recipient ID is required"),
  subject: z.string().min(1, "Subject is required"),
  body: z.string().min(1, "Message body is required"),
})

function ComposeDialog() {
  const [open, setOpen] = useState(false)
  const create = useCreateInternalMessage()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const form = useForm<z.infer<typeof composeSchema>>({
    resolver: zodResolver(composeSchema),
    defaultValues: { recipientId: 0, subject: "", body: "" }
  })

  function onSubmit(values: z.infer<typeof composeSchema>) {
    create.mutate({ data: values }, {
      onSuccess: () => {
        toast({ title: "Message sent" })
        queryClient.invalidateQueries({ queryKey: getListInternalMessagesQueryKey() })
        setOpen(false)
        form.reset()
      },
      onError: () => {
        toast({ title: "Failed to send message", variant: "destructive" })
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button><Send className="w-4 h-4 mr-2" /> Compose</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New Message</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField control={form.control} name="recipientId" render={({ field }) => (
              <FormItem>
                <FormLabel>Recipient Member ID</FormLabel>
                <FormControl><Input type="number" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )}/>
            <FormField control={form.control} name="subject" render={({ field }) => (
              <FormItem>
                <FormLabel>Subject</FormLabel>
                <FormControl><Input placeholder="Subject..." {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )}/>
            <FormField control={form.control} name="body" render={({ field }) => (
              <FormItem>
                <FormLabel>Message</FormLabel>
                <FormControl><Textarea rows={5} placeholder="Write your message here..." {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )}/>
            <Button type="submit" disabled={create.isPending} className="w-full">
              {create.isPending ? "Sending..." : "Send Message"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
