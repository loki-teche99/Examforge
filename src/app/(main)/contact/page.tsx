import { Button } from '@/components/ui/button';

export default function ContactPage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-2xl">
      <h1 className="text-3xl font-bold text-center mb-2">Contact Us</h1>
      <p className="text-muted-foreground text-center mb-8">Have a question or feedback? We'd love to hear from you.</p>
      
      <form className="space-y-4 bg-card border rounded-xl p-6">
        <div>
          <label className="text-sm font-medium mb-1 block">Name</label>
          <input type="text" className="w-full h-10 px-3 border rounded-md" />
        </div>
        <div>
          <label className="text-sm font-medium mb-1 block">Email</label>
          <input type="email" className="w-full h-10 px-3 border rounded-md" />
        </div>
        <div>
          <label className="text-sm font-medium mb-1 block">Message</label>
          <textarea className="w-full p-3 border rounded-md" rows={5}></textarea>
        </div>
        <Button className="w-full">Send Message</Button>
      </form>
    </div>
  );
}
