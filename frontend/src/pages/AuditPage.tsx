import { useState, useMemo } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useAuditEvents, useAuditDocuments } from '@/hooks/useAudit';
import { Search, Download, Upload, FileText, Filter, Calendar, User, Loader2 } from 'lucide-react';

const eventTypeColors: Record<string, string> = {
  upload: 'bg-primary/10 text-primary',
  edit: 'bg-warning/10 text-warning',
  delete: 'bg-danger/10 text-danger',
  generate: 'bg-success/10 text-success',
  login: 'bg-muted text-muted-foreground',
  create: 'bg-primary/10 text-primary',
  update: 'bg-warning/10 text-warning',
};

export default function AuditPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const { data: apiEvents, isLoading } = useAuditEvents();
  const { data: apiDocuments } = useAuditDocuments();

  // Map API events to display format
  const auditEvents = useMemo(() => {
    if (!apiEvents) return [];
    return apiEvents.map(e => ({
      id: e.id,
      user: e.user || 'System',
      action: e.action,
      target: e.target || '',
      timestamp: new Date(e.created_at),
      eventType: e.event_type,
    }));
  }, [apiEvents]);

  const uniqueUsers = [...new Set(auditEvents.map((e) => e.user))];

  const filteredEvents = auditEvents.filter((event) => {
    const matchesSearch =
      event.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.target.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.user.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesUser = selectedUser === 'all' || event.user === selectedUser;
    const matchesType = selectedType === 'all' || event.eventType === selectedType;
    return matchesSearch && matchesUser && matchesType;
  });

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  // Activity stats from real data
  const today = new Date();
  const todayCount = auditEvents.filter(e =>
    e.timestamp.toDateString() === today.toDateString()
  ).length;
  const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
  const weekCount = auditEvents.filter(e => e.timestamp >= weekAgo).length;
  const monthAgo = new Date(today.getFullYear(), today.getMonth(), 1);
  const monthCount = auditEvents.filter(e => e.timestamp >= monthAgo).length;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />

      <main className="flex-1 p-6">
        <div className="mx-auto max-w-7xl space-y-6 animate-fade-in">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">Audit Center</h1>
            <p className="mt-1 text-muted-foreground">
              Vollständige Protokollierung aller Systemaktivitäten
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-4">
            {/* Main Content */}
            <div className="lg:col-span-3 space-y-6">
              {/* Filters */}
              <Card className="card-shadow">
                <CardContent className="pt-6">
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="relative flex-1 min-w-[200px]">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        placeholder="Suchen..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    <Select value={selectedUser} onValueChange={setSelectedUser}>
                      <SelectTrigger className="w-48">
                        <User className="mr-2 h-4 w-4" />
                        <SelectValue placeholder="Benutzer" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Alle Benutzer</SelectItem>
                        {uniqueUsers.map((user) => (
                          <SelectItem key={user} value={user}>
                            {user.split('@')[0]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select value={selectedType} onValueChange={setSelectedType}>
                      <SelectTrigger className="w-40">
                        <Filter className="mr-2 h-4 w-4" />
                        <SelectValue placeholder="Typ" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Alle Typen</SelectItem>
                        <SelectItem value="upload">Upload</SelectItem>
                        <SelectItem value="edit">Bearbeitung</SelectItem>
                        <SelectItem value="create">Erstellen</SelectItem>
                        <SelectItem value="update">Update</SelectItem>
                        <SelectItem value="delete">Löschung</SelectItem>
                        <SelectItem value="generate">Report</SelectItem>
                        <SelectItem value="login">Login</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              {/* Loading State */}
              {isLoading && (
                <Card className="card-shadow">
                  <CardContent className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    <span className="ml-3 text-muted-foreground">Lade Audit-Ereignisse...</span>
                  </CardContent>
                </Card>
              )}

              {/* Audit Table */}
              {!isLoading && (
                <Card className="card-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>Aktivitätsprotokoll</CardTitle>
                        <CardDescription>
                          {filteredEvents.length} Ereignisse gefunden
                        </CardDescription>
                      </div>
                      <Button variant="outline">
                        <Download className="mr-2 h-4 w-4" />
                        CSV exportieren
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {filteredEvents.length === 0 ? (
                      <div className="py-12 text-center text-muted-foreground">
                        Keine Audit-Ereignisse gefunden
                      </div>
                    ) : (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Zeitstempel</TableHead>
                            <TableHead>Benutzer</TableHead>
                            <TableHead>Aktion</TableHead>
                            <TableHead>Ziel</TableHead>
                            <TableHead>Typ</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredEvents.map((event, index) => (
                            <TableRow
                              key={event.id}
                              className={index % 2 === 1 ? 'bg-table-row-alt' : ''}
                            >
                              <TableCell className="font-mono text-sm">
                                <div className="flex items-center gap-2">
                                  <Calendar className="h-4 w-4 text-muted-foreground" />
                                  {formatDate(event.timestamp)}
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                                    {event.user.split('.')[0]?.[0]?.toUpperCase() || '?'}
                                    {event.user.split('.')[1]?.[0]?.toUpperCase() || ''}
                                  </div>
                                  <span className="text-sm">{event.user.split('@')[0]}</span>
                                </div>
                              </TableCell>
                              <TableCell className="font-medium">{event.action}</TableCell>
                              <TableCell className="text-muted-foreground">
                                {event.target}
                              </TableCell>
                              <TableCell>
                                <Badge
                                  variant="secondary"
                                  className={eventTypeColors[event.eventType] || 'bg-muted text-muted-foreground'}
                                >
                                  {event.eventType}
                                </Badge>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <Card className="card-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Upload className="h-5 w-5 text-primary" />
                    Dokumente
                  </CardTitle>
                  <CardDescription>
                    Richtlinien und Methodendokumentation
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div
                    className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-6 hover:border-primary/50 cursor-pointer transition-colors"
                  >
                    <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground text-center">
                      Dokument hochladen
                    </p>
                  </div>

                  <div className="space-y-2">
                    {apiDocuments && apiDocuments.length > 0 ? (
                      apiDocuments.map((doc) => (
                        <div key={doc.id} className="flex items-center gap-3 rounded-lg border border-border p-3 hover:bg-accent/50 transition-colors cursor-pointer">
                          <FileText className="h-5 w-5 text-primary" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">
                              {doc.filename}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(doc.created_at).toLocaleDateString('de-DE')}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-2">
                        Keine Dokumente vorhanden
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card className="card-shadow">
                <CardHeader>
                  <CardTitle className="text-sm">Aktivitäts-Statistik</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Heute</span>
                    <span className="font-bold">{todayCount}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Diese Woche</span>
                    <span className="font-bold">{weekCount}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Dieser Monat</span>
                    <span className="font-bold">{monthCount}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
