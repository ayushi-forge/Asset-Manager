import { useState, useRef } from "react";
import Papa from "papaparse";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useUploadBatch, type UploadBatchData } from "@/hooks/use-smartbatch";
import { useToast } from "@/hooks/use-toast";
import { UploadCloud, FileType, CheckCircle2, Loader2, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";

export default function UploadPage() {
  const [data, setData] = useState<UploadBatchData[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const uploadMutation = useUploadBatch();
  const [, setLocation] = useLocation();

  const processFile = (file: File) => {
    if (!file.name.endsWith('.csv')) {
      toast({ title: "Invalid File", description: "Please upload a valid CSV file.", variant: "destructive" });
      return;
    }
    
    setFileName(file.name);
    
    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => {
        // Map CSV rows to expected format
        try {
          const parsedData: UploadBatchData[] = results.data.map((row: any) => ({
            batch_id: Number(row.batch_id || row.batchId || row.BatchID || 0),
            energy: Number(row.energy || row.Energy || 0),
            carbon: Number(row.carbon || row.Carbon || 0),
            yield_rate: Number(row.yield_rate || row.yieldRate || row.YieldRate || 0),
            temperature: Number(row.temperature || row.Temperature || 0),
            machine_speed: Number(row.machine_speed || row.machineSpeed || row.MachineSpeed || 0),
          })).filter(row => row.batch_id > 0); // basic validation
          
          if (parsedData.length === 0) {
            throw new Error("No valid data found in CSV. Please check headers.");
          }

          setData(parsedData);
          toast({
            title: "File Parsed Successfully",
            description: `Loaded ${parsedData.length} valid rows from ${file.name}.`
          });
        } catch (err: any) {
          toast({ title: "Parsing Error", description: err.message, variant: "destructive" });
          setData([]);
          setFileName(null);
        }
      },
      error: (error) => {
        toast({ title: "Error reading file", description: error.message, variant: "destructive" });
      }
    });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const handleDragLeave = () => setIsDragging(false);
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  const handleSubmit = () => {
    if (data.length === 0) return;
    
    uploadMutation.mutate(data, {
      onSuccess: (res) => {
        toast({
          title: "Upload Successful",
          description: res.message || `Processed ${res.count} batches.`
        });
        setLocation("/analysis");
      },
      onError: (err) => {
        toast({ title: "Upload Failed", description: err.message, variant: "destructive" });
      }
    });
  };

  return (
    <div className="space-y-8 animate-fade-in-up max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-display font-bold mb-2">Data Ingestion</h1>
        <p className="text-muted-foreground">Upload manufacturing batch logs (CSV format) for AI optimization processing.</p>
      </div>

      <Card className="glass-panel">
        <CardContent className="p-8">
          <div 
            className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-200 
              ${isDragging ? 'border-primary bg-primary/5' : 'border-white/10 hover:border-white/20'} 
              ${fileName ? 'bg-green-500/5 border-green-500/30' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept=".csv" 
              className="hidden" 
            />
            
            {fileName ? (
              <div className="flex flex-col items-center justify-center space-y-4">
                <div className="h-16 w-16 rounded-full bg-green-500/20 flex items-center justify-center text-green-500">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white">{fileName}</h3>
                  <p className="text-muted-foreground mt-1">{data.length} records ready for processing</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => { setData([]); setFileName(null); }} className="mt-2">
                  Choose Different File
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center space-y-4">
                <div className="h-16 w-16 rounded-full bg-card flex items-center justify-center border border-white/5 shadow-inner">
                  <UploadCloud className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white mb-2">Drag and drop your CSV here</h3>
                  <p className="text-muted-foreground max-w-md mx-auto">
                    Ensure headers include: batch_id, energy, carbon, yield_rate, temperature, machine_speed.
                  </p>
                </div>
                <Button onClick={() => fileInputRef.current?.click()} className="mt-4 shadow-lg shadow-primary/20">
                  Browse Files
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {data.length > 0 && (
        <div className="space-y-6 animate-fade-in-up delay-100">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Data Preview</h2>
            <Button 
              size="lg" 
              onClick={handleSubmit} 
              disabled={uploadMutation.isPending}
              className="font-medium px-6 shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all"
            >
              {uploadMutation.isPending ? (
                <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processing...</>
              ) : (
                <>Submit to System <ArrowRight className="ml-2 h-5 w-5" /></>
              )}
            </Button>
          </div>
          
          <Card className="border-white/10 bg-card/30 overflow-hidden">
            <Table>
              <TableHeader className="bg-card/50">
                <TableRow className="border-white/10 hover:bg-transparent">
                  <TableHead>Batch ID</TableHead>
                  <TableHead className="text-right">Energy (kWh)</TableHead>
                  <TableHead className="text-right">Carbon (kg)</TableHead>
                  <TableHead className="text-right">Yield (%)</TableHead>
                  <TableHead className="text-right">Temp (°C)</TableHead>
                  <TableHead className="text-right">Speed</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.slice(0, 5).map((row, i) => (
                  <TableRow key={i} className="border-white/5 hover:bg-white/5 transition-colors">
                    <TableCell className="font-medium">{row.batch_id}</TableCell>
                    <TableCell className="text-right">{row.energy.toFixed(1)}</TableCell>
                    <TableCell className="text-right">{row.carbon.toFixed(1)}</TableCell>
                    <TableCell className="text-right">{row.yield_rate.toFixed(1)}</TableCell>
                    <TableCell className="text-right">{row.temperature.toFixed(1)}</TableCell>
                    <TableCell className="text-right">{row.machine_speed.toFixed(1)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {data.length > 5 && (
              <div className="p-4 text-center text-sm text-muted-foreground border-t border-white/5 bg-card/20">
                Showing 5 of {data.length} records
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
