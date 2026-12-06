
'use client';

import { useState, useMemo, useCallback } from 'react';
import { 
  Briefcase, 
  Search, 
  MapPin, 
  Users, 
  Phone, 
  Facebook, 
  Instagram, 
  MessageSquare, 
  Plus, 
  Trash2, 
  Filter, 
  BarChart3,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Navigation
} from 'lucide-react';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { BusinessLead, LeadStatus, LeadType } from '@/types';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

// Static Data for Towns and Mock Leads
const SRI_LANKA_TOWNS = [
  { name: 'Kurunegala', x: 450, y: 350 },
  { name: 'Negombo', x: 350, y: 400 },
  { name: 'Kandy', x: 550, y: 400 },
  { name: 'Colombo', x: 350, y: 480 },
  { name: 'Gampaha', x: 380, y: 430 },
  { name: 'Narammala', x: 420, y: 360 },
  { name: 'Kuliyapitiya', x: 400, y: 330 },
  { name: 'Pannala', x: 390, y: 380 },
  { name: 'Polgahawela', x: 460, y: 380 },
];

const MOCK_DISCOVERY_LEADS: BusinessLead[] = [
  { id: '1', name: 'Wijaya Hardware', type: 'shop', status: 'cold', contact: '0712345678', address: 'Negombo Rd, Kurunegala', town: 'Kurunegala', coordinates: { x: 455, y: 345 }, socialLinks: { facebook: 'fb.com/wijaya' } },
  { id: '2', name: 'Amila Fabricators', type: 'fabricator', status: 'cold', contact: '0777654321', address: 'Market St, Negombo', town: 'Negombo', coordinates: { x: 355, y: 395 }, socialLinks: { instagram: '@amila_fab' } },
  { id: '3', name: 'Ceiling Master Kamal', type: 'bass', status: 'cold', contact: '0755554433', address: 'Station Rd, Gampaha', town: 'Gampaha', coordinates: { x: 385, y: 425 }, socialLinks: {} },
  { id: '4', name: 'Lanka Interior Solutions', type: 'contractor', status: 'cold', contact: '0700001122', address: 'Main St, Kandy', town: 'Kandy', coordinates: { x: 545, y: 405 }, socialLinks: { facebook: 'fb.com/lankainterior' } },
  { id: '5', name: 'Sivilima Center Narammala', type: 'shop', status: 'cold', contact: '0372244556', address: 'Narammala Center', town: 'Narammala', coordinates: { x: 425, y: 365 }, socialLinks: {} },
];

export default function BusinessHubPage() {
  const [selectedTown, setSelectedTown] = useState<string>('Kurunegala');
  const [radius, setRadius] = useState<string>('10');
  const [activeTab, setActiveTab] = useState('discovery');
  const [savedLeads, setSavedLeads] = useState<BusinessLead[]>([]);
  const [isScanning, setIsScanning] = useState(false);

  // Discovery Logic
  const discoveredLeads = useMemo(() => {
    const center = SRI_LANKA_TOWNS.find(t => t.name === selectedTown);
    if (!center) return [];

    return MOCK_DISCOVERY_LEADS.map(lead => {
      const dx = lead.coordinates.x - center.x;
      const dy = lead.coordinates.y - center.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      return { ...lead, distance: Math.round(distance * 0.5) }; // Scaled for demo
    }).filter(lead => lead.distance! <= parseInt(radius));
  }, [selectedTown, radius]);

  const handleScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      toast({
        title: "Scan Complete",
        description: `Found ${discoveredLeads.length} potential leads near ${selectedTown}.`,
      });
    }, 800);
  };

  const handleSaveLead = (lead: BusinessLead) => {
    if (savedLeads.find(l => l.id === lead.id)) return;
    setSavedLeads(prev => [...prev, { ...lead, status: 'interested' }]);
    toast({
      title: "Lead Saved",
      description: `${lead.name} added to your CRM.`,
    });
  };

  const handleDeleteLead = (id: string) => {
    setSavedLeads(prev => prev.filter(l => l.id !== id));
  };

  const updateLeadStatus = (id: string, status: LeadStatus) => {
    setSavedLeads(prev => prev.map(l => l.id === id ? { ...l, status } : l));
  };

  const handleWhatsApp = (contact: string, name: string) => {
    const message = encodeURIComponent(`Hi ${name}, I'm from Sivilima Narammala. I'd like to share our new wholesale price list for PVC Panels and Marble Sheets with you.`);
    window.open(`https://wa.me/${contact.replace(/[^0-9]/g, '')}?text=${message}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur z-30">
        <div className="container mx-auto flex items-center justify-between p-4">
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <Briefcase className="w-6 h-6 text-primary" />
            <h1 className="text-xl font-bold font-headline text-foreground tracking-tight">
              DesignPro <span className="text-primary">Business Hub</span>
            </h1>
          </Link>
          <div className="flex items-center gap-4">
             <Badge variant="secondary" className="hidden sm:flex">Wholesale Expansion Mode</Badge>
          </div>
        </div>
      </header>

      <main className="flex-grow container mx-auto p-4 md:p-8">
        <Tabs defaultValue="discovery" className="w-full space-y-6" onValueChange={setActiveTab}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
             <TabsList className="grid w-full max-w-md grid-cols-3">
              <TabsTrigger value="discovery" className="gap-2">
                <Search className="w-4 h-4" />
                Discovery
              </TabsTrigger>
              <TabsTrigger value="crm" className="gap-2">
                <Users className="w-4 h-4" />
                CRM
              </TabsTrigger>
              <TabsTrigger value="map" className="gap-2">
                <Navigation className="w-4 h-4" />
                Territory
              </TabsTrigger>
            </TabsList>
            
            {activeTab === 'discovery' && (
              <div className="flex flex-wrap items-center gap-2 bg-card border rounded-lg p-1.5 shadow-sm">
                 <Select value={selectedTown} onValueChange={setSelectedTown}>
                    <SelectTrigger className="w-[140px] h-9 border-none focus:ring-0">
                      <MapPin className="w-3.5 h-3.5 mr-2 text-primary" />
                      <SelectValue placeholder="Town" />
                    </SelectTrigger>
                    <SelectContent>
                      {SRI_LANKA_TOWNS.map(t => <SelectItem key={t.name} value={t.name}>{t.name}</SelectItem>)}
                    </SelectContent>
                 </Select>
                 <div className="h-6 w-px bg-border mx-1" />
                 <Select value={radius} onValueChange={setRadius}>
                    <SelectTrigger className="w-[110px] h-9 border-none focus:ring-0">
                      <Filter className="w-3.5 h-3.5 mr-2 text-primary" />
                      <SelectValue placeholder="Radius" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">5 km</SelectItem>
                      <SelectItem value="10">10 km</SelectItem>
                      <SelectItem value="25">25 km</SelectItem>
                      <SelectItem value="50">50 km</SelectItem>
                    </SelectContent>
                 </Select>
                 <Button size="sm" onClick={handleScan} disabled={isScanning} className="h-8">
                    {isScanning ? "Scanning..." : "Scan Territory"}
                 </Button>
              </div>
            )}
          </div>

          <TabsContent value="discovery" className="mt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {discoveredLeads.length > 0 ? (
                discoveredLeads.map(lead => (
                  <Card key={lead.id} className="group hover:shadow-md transition-shadow border-primary/10">
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <Badge variant="outline" className="capitalize text-[10px]">{lead.type}</Badge>
                        <span className="text-[10px] font-bold text-muted-foreground uppercase">{lead.distance}km away</span>
                      </div>
                      <CardTitle className="text-lg mt-1">{lead.name}</CardTitle>
                      <CardDescription className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {lead.address}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pb-4">
                      <div className="flex items-center gap-4 mt-2">
                        {lead.socialLinks.facebook && <Facebook className="w-4 h-4 text-blue-600 cursor-pointer" />}
                        {lead.socialLinks.instagram && <Instagram className="w-4 h-4 text-pink-600 cursor-pointer" />}
                        <Phone className="w-4 h-4 text-green-600 cursor-pointer" />
                      </div>
                    </CardContent>
                    <CardFooter className="pt-0 flex gap-2">
                      <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={() => handleSaveLead(lead)}>
                        <Plus className="w-3.5 h-3.5 mr-1" /> Save to CRM
                      </Button>
                      <Button size="sm" variant="secondary" className="flex-1 text-xs" onClick={() => handleWhatsApp(lead.contact, lead.name)}>
                        <MessageSquare className="w-3.5 h-3.5 mr-1" /> WhatsApp
                      </Button>
                    </CardFooter>
                  </Card>
                ))
              ) : (
                <div className="col-span-full py-20 text-center bg-card rounded-lg border border-dashed">
                  <AlertCircle className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
                  <p className="text-muted-foreground">No leads found in this radius. Try expanding your search area.</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="crm" className="mt-0">
             <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <Card className="lg:col-span-1 border-primary/20 bg-primary/5">
                   <CardHeader>
                      <CardTitle className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
                         <BarChart3 className="w-4 h-4" />
                         Pipeline Stats
                      </CardTitle>
                   </CardHeader>
                   <CardContent className="space-y-4">
                      <div className="flex justify-between items-center">
                         <span className="text-sm">Total Leads</span>
                         <span className="font-bold">{savedLeads.length}</span>
                      </div>
                      <div className="flex justify-between items-center">
                         <span className="text-sm text-blue-600">Interested</span>
                         <span className="font-bold">{savedLeads.filter(l => l.status === 'interested').length}</span>
                      </div>
                      <div className="flex justify-between items-center">
                         <span className="text-sm text-green-600">Active Dealers</span>
                         <span className="font-bold">{savedLeads.filter(l => l.status === 'active-dealer').length}</span>
                      </div>
                   </CardContent>
                </Card>

                <div className="lg:col-span-3 space-y-4">
                  <div className="flex items-center justify-between">
                     <h2 className="text-xl font-bold">Managed Leads</h2>
                     <Button variant="outline" size="sm" className="gap-2">
                        <Filter className="w-3.5 h-3.5" /> Filter List
                     </Button>
                  </div>
                  
                  <ScrollArea className="h-[600px] rounded-md">
                     <div className="space-y-3">
                        {savedLeads.length > 0 ? (
                          savedLeads.map(lead => (
                            <Card key={lead.id} className="relative overflow-hidden">
                               <div className={cn(
                                 "absolute left-0 top-0 bottom-0 w-1",
                                 lead.status === 'interested' ? 'bg-blue-500' : 
                                 lead.status === 'active-dealer' ? 'bg-green-500' : 'bg-slate-300'
                               )} />
                               <CardContent className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                  <div className="flex items-center gap-3">
                                     <div className="p-2 rounded-full bg-muted">
                                        <Briefcase className="w-4 h-4" />
                                     </div>
                                     <div>
                                        <p className="font-bold text-sm leading-none mb-1">{lead.name}</p>
                                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                                           <MapPin className="w-3 h-3" /> {lead.town}
                                        </p>
                                     </div>
                                  </div>

                                  <div className="flex items-center gap-2">
                                     <Select 
                                        value={lead.status} 
                                        onValueChange={(val) => updateLeadStatus(lead.id, val as LeadStatus)}
                                      >
                                        <SelectTrigger className="w-[140px] h-8 text-xs">
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                          <SelectItem value="cold">Cold</SelectItem>
                                          <SelectItem value="interested">Interested</SelectItem>
                                          <SelectItem value="active-dealer">Active Dealer</SelectItem>
                                        </SelectContent>
                                     </Select>
                                     <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDeleteLead(lead.id)}>
                                        <Trash2 className="w-4 h-4" />
                                     </Button>
                                     <Button size="sm" className="h-8 px-3 text-xs gap-1.5" onClick={() => handleWhatsApp(lead.contact, lead.name)}>
                                        <MessageSquare className="w-3.5 h-3.5" /> Share Catalog
                                     </Button>
                                  </div>
                               </CardContent>
                            </Card>
                          ))
                        ) : (
                          <div className="py-20 text-center bg-card rounded-lg border border-dashed">
                             <Users className="w-10 h-10 text-muted-foreground/20 mx-auto mb-2" />
                             <p className="text-muted-foreground text-sm">Your CRM is empty. Save leads from Discovery to get started.</p>
                          </div>
                        )}
                     </div>
                  </ScrollArea>
                </div>
             </div>
          </TabsContent>

          <TabsContent value="map" className="mt-0">
             <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                <Card className="lg:col-span-1">
                   <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                         <Navigation className="w-5 h-5 text-primary" />
                         Territory View
                      </CardTitle>
                      <CardDescription>Visualizing market coverage across Sri Lanka.</CardDescription>
                   </CardHeader>
                   <CardContent className="space-y-6">
                      <div className="space-y-2">
                         <p className="text-xs font-bold uppercase text-muted-foreground">Map Legend</p>
                         <div className="flex items-center gap-2 text-sm">
                            <div className="w-3 h-3 rounded-full bg-green-500" />
                            <span>Active Dealer</span>
                         </div>
                         <div className="flex items-center gap-2 text-sm">
                            <div className="w-3 h-3 rounded-full bg-accent" />
                            <span>Interested Prospect</span>
                         </div>
                         <div className="flex items-center gap-2 text-sm">
                            <div className="w-3 h-3 rounded-full bg-slate-300" />
                            <span>Cold Lead</span>
                         </div>
                      </div>
                      
                      <div className="p-4 rounded-lg bg-muted/50 border space-y-2">
                         <p className="text-xs font-medium text-muted-foreground italic">"Your strongest concentration is currently in Kurunegala. Consider expanding towards Negombo."</p>
                      </div>
                   </CardContent>
                </Card>

                <div className="lg:col-span-3 flex items-center justify-center p-8 bg-card border rounded-xl min-h-[500px] relative overflow-hidden">
                   {/* Mock SVG Map of Sri Lanka */}
                   <svg viewBox="0 0 1000 1000" className="w-full h-full max-w-md opacity-20 absolute inset-0 m-auto pointer-events-none">
                      <path d="M400,200 Q500,150 600,200 T700,400 T600,700 T400,850 T250,700 T300,400 T400,200" fill="none" stroke="currentColor" strokeWidth="20" />
                   </svg>
                   
                   <div className="relative w-full h-[600px] max-w-md">
                      {/* Town Labels */}
                      {SRI_LANKA_TOWNS.map(town => (
                         <div 
                            key={town.name} 
                            className="absolute flex flex-col items-center gap-1 group" 
                            style={{ left: `${(town.name === 'Negombo' ? town.x - 30 : town.x) / 10}%`, top: `${town.y / 10}%` }}
                          >
                            <div className="p-1 rounded-full bg-primary/20 border border-primary/40">
                               <div className="w-2 h-2 rounded-full bg-primary" />
                            </div>
                            <span className="text-[10px] font-bold text-muted-foreground/60 group-hover:text-primary transition-colors">{town.name}</span>
                         </div>
                      ))}

                      {/* Lead Markers */}
                      {MOCK_DISCOVERY_LEADS.concat(savedLeads).map((lead, idx) => {
                         const hasDealer = savedLeads.find(l => l.id === lead.id && l.status === 'active-dealer');
                         const hasInterested = savedLeads.find(l => l.id === lead.id && l.status === 'interested');
                         
                         return (
                           <div 
                              key={`${lead.id}-${idx}`}
                              className="absolute cursor-pointer animate-in fade-in zoom-in"
                              style={{ left: `${lead.coordinates.x / 10}%`, top: `${lead.coordinates.y / 10}%` }}
                              title={lead.name}
                            >
                               <div className={cn(
                                 "w-3 h-3 rounded-full border-2 border-white shadow-sm transition-transform hover:scale-150",
                                 hasDealer ? "bg-green-500 w-4 h-4 z-10" : hasInterested ? "bg-accent" : "bg-slate-300"
                               )} />
                           </div>
                         );
                      })}
                   </div>
                </div>
             </div>
          </TabsContent>
        </Tabs>
      </main>

      <footer className="py-6 md:px-8 border-t bg-muted/20">
        <div className="container flex flex-col items-center justify-between gap-4 md:h-12 md:flex-row">
          <p className="text-center text-xs leading-loose text-muted-foreground">
            Sivilima Narammala Expansion Toolkit &copy; {new Date().getFullYear()}
          </p>
          <Link href="/" className="text-xs font-bold text-primary hover:underline">Return to Calculators</Link>
        </div>
      </footer>
    </div>
  );
}
