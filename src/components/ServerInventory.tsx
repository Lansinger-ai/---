import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Plus, 
  CheckSquare, 
  Download, 
  RefreshCw, 
  Settings2, 
  SearchCode,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Database,
  HardDrive,
  Activity,
  Zap,
  Network,
  Disc,
  Layers,
  History,
  Server,
  Filter,
  Edit3,
  Package,
  Cpu as ModelIcon,
  X,
  ArrowRight,
  ChevronDown,
  Trash2,
  AlertCircle
} from 'lucide-react';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { ServerComponentRecord } from '@/src/types';

const MOCK_DATA: ServerComponentRecord[] = [
  { 
    id: 1, 
    serverSN: 'N888500240301021', 
    serverPackage: '计算型 A1',
    serverModel: 'H3C UniServer R4900 G3',
    slots: { CPU: 2, '内存': 32, '硬盘': 12, 'SSD': 4, 'NVME': 3, 'GPU': 8, '网卡': 10, 'RAID/HBA': 2 },
    updateTime: '2026-01-27 19:19:29' 
  },
  { 
    id: 2, 
    serverSN: 'N888011240902011', 
    serverPackage: '异构计算型 G1',
    serverModel: 'Dell PowerEdge R740',
    slots: { CPU: 2, '内存': 32, '硬盘': 0, 'SSD': 8, 'NVME': 3, 'GPU': 4, '网卡': 10, 'RAID/HBA': 1 },
    updateTime: '2026-01-27 19:19:36' 
  },
  { 
    id: 3, 
    serverSN: 'A925247X4602747', 
    serverPackage: '通用型 S1',
    serverModel: 'Huawei Taishan 200',
    slots: { CPU: 1, '内存': 16, '硬盘': 8, 'SSD': 2, 'NVME': 3, 'GPU': 0, '网卡': 4, 'RAID/HBA': 0 },
    updateTime: '2026-01-27 19:19:38' 
  },
  { 
    id: 4, 
    serverSN: 'A925247X4604440', 
    serverPackage: '计算型 A1',
    serverModel: 'H3C UniServer R4900 G3',
    slots: { CPU: 2, '内存': 64, '硬盘': 24, 'SSD': 0, 'NVME': 4, 'GPU': 2, '网卡': 12, 'RAID/HBA': 2 },
    updateTime: '2026-01-27 19:19:57' 
  },
];

const SLOT_COLUMNS = [
  { key: 'CPU', icon: Cpu, label: 'CPU', color: 'text-rose-600', bg: 'bg-rose-50' },
  { key: '内存', icon: Layers, label: '内存', color: 'text-blue-600', bg: 'bg-blue-50' },
  { key: '硬盘', icon: Database, label: '硬盘', color: 'text-amber-600', bg: 'bg-amber-50' },
  { key: 'SSD', icon: HardDrive, label: 'SSD', color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { key: 'NVME', icon: Zap, label: 'NVME', color: 'text-cyan-600', bg: 'bg-cyan-50' },
  { key: 'GPU', icon: Activity, label: 'GPU', color: 'text-purple-600', bg: 'bg-purple-50' },
  { key: '网卡', icon: Network, label: '网卡', color: 'text-indigo-600', bg: 'bg-indigo-50' },
  { key: 'RAID/HBA', icon: Disc, label: 'RAID', color: 'text-slate-600', bg: 'bg-slate-50' },
] as const;

export default function ServerInventory() {
  const [data, setData] = useState<ServerComponentRecord[]>(MOCK_DATA);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isBatchUpdateOpen, setIsBatchUpdateOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<ServerComponentRecord | null>(null);
  
  const [batchStep, setBatchStep] = useState<1 | 2 | 3>(1);
  const [batchUpdateType, setBatchUpdateType] = useState<'sn' | 'package' | 'model'>('sn');
  const [batchUpdateInput, setBatchUpdateInput] = useState('');
  
  // 选中的目标 SN 列表
  const [targetSNs, setTargetSNs] = useState<string[]>([]);
  
  const [batchSlots, setBatchSlots] = useState<Record<string, number>>({
    CPU: 0, '内存': 0, '硬盘': 0, 'SSD': 0, 'NVME': 0, 'GPU': 0, '网卡': 0, 'RAID/HBA': 0
  });

  const toggleSelectAll = () => {
    if (selectedIds.length === data.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(data.map(d => d.id));
    }
  };

  const toggleSelect = (id: number) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  // 当第一步点击“下一步”时，根据条件自动带出 SN
  const generateTargetSNs = () => {
    let sns: string[] = [];
    if (batchUpdateType === 'sn') {
      sns = batchUpdateInput.split(/[\n,，\s]+/).filter(s => s.trim() !== '');
    } else if (batchUpdateType === 'package') {
      sns = data.filter(item => item.serverPackage.includes(batchUpdateInput)).map(i => i.serverSN);
    } else if (batchUpdateType === 'model') {
      sns = data.filter(item => item.serverModel.includes(batchUpdateInput)).map(i => i.serverSN);
    }
    setTargetSNs([...new Set(sns)]);
  };

  const handleEditRecord = (record: ServerComponentRecord) => {
    setEditingRecord(JSON.parse(JSON.stringify(record))); // 深拷贝
    setIsEditModalOpen(true);
  };

  const handleUpdateRecord = () => {
    if (!editingRecord) return;
    
    setData(prev => prev.map(item => 
      item.id === editingRecord.id 
        ? { ...editingRecord, updateTime: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-') } 
        : item
    ));
    setIsEditModalOpen(false);
    setEditingRecord(null);
  };

  const updateEditSlotValue = (key: string, val: string) => {
    if (!editingRecord) return;
    const n = parseInt(val) || 0;
    setEditingRecord({
      ...editingRecord,
      slots: { ...editingRecord.slots, [key]: n }
    });
  };

  const removeSN = (sn: string) => {
    setTargetSNs(prev => prev.filter(s => s !== sn));
  };

  const handleBatchUpdateSubmit = () => {
    setIsBatchUpdateOpen(false);
    setBatchStep(1);
    alert(`成功对 ${targetSNs.length} 台服务器完成批量更新`);
  };

  const updateBatchSlotValue = (key: string, val: string) => {
    const n = parseInt(val) || 0;
    setBatchSlots(prev => ({ ...prev, [key]: n }));
  };

  return (
    <div className="flex flex-col h-screen bg-[#F8FAFC] text-slate-900 overflow-hidden font-sans">
      {/* 增强型页眉 */}
      <header className="px-6 py-4 bg-white border-b border-slate-200 shadow-sm flex items-center justify-between z-30">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-100 shrink-0">
            <Server className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-800">服务器配件槽位资产管理</h1>
            <p className="text-xs text-slate-400 font-semibold tracking-wide">Infrastructure Component Slot Audit</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
            <Input 
              placeholder="快速查找 SN..." 
              className="h-10 w-96 pl-9 pr-4 rounded-xl border-slate-200 bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-indigo-600/10 focus:border-indigo-600 transition-all text-sm font-medium"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </header>

      {/* 增强型操作栏 */}
      <div className="px-6 py-3 bg-white border-b border-slate-200 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <Button 
            variant="default" 
            className="h-9 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 font-bold gap-2 shadow-md shadow-indigo-100"
            onClick={() => setIsBatchUpdateOpen(true)}
          >
            <Edit3 className="w-4 h-4" />
            批量更新
          </Button>
          <div className="w-[1px] h-6 bg-slate-200 mx-1" />
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-lg border border-slate-200 shadow-inner">
            <Button variant="ghost" size="sm" className="h-7 text-xs font-bold px-3 gap-2 text-slate-600 hover:bg-white transition-all">
              <RefreshCw className="w-3.5 h-3.5" />
              刷新
            </Button>
            <Button variant="ghost" size="sm" className="h-7 text-xs font-bold px-3 gap-2 text-slate-600 hover:bg-white">
              <Download className="w-3.5 h-3.5" />
              导出
            </Button>
          </div>
        </div>
      </div>

      {/* 表格容器 */}
      <div className="flex-1 overflow-auto bg-[#F1F5F9]/50">
        <div className="p-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl shadow-slate-200/50 overflow-hidden">
            <div className="overflow-x-auto relative scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
              <Table className="border-separate border-spacing-0">
                <TableHeader>
                  <TableRow className="bg-slate-50/80 hover:bg-slate-50/80 text-nowrap">
                    <TableHead className="sticky left-0 z-40 bg-slate-50 border-b border-slate-200 w-12 px-6 py-5 after:content-[''] after:absolute after:right-0 after:top-0 after:bottom-0 after:w-[1px] after:bg-slate-200">
                      <Checkbox 
                        checked={selectedIds.length === data.length && data.length > 0}
                        onCheckedChange={toggleSelectAll}
                      />
                    </TableHead>
                    <TableHead className="sticky left-12 z-40 bg-slate-50 border-b border-slate-200 w-16 font-bold text-slate-500 text-[10px] uppercase tracking-widest pl-4 after:content-[''] after:absolute after:right-0 after:top-0 after:bottom-0 after:w-[1px] after:bg-slate-200">序号</TableHead>
                    <TableHead className="sticky left-28 z-40 bg-slate-50 border-b border-slate-200 min-w-[180px] font-bold text-slate-500 text-[10px] uppercase tracking-widest pl-4 after:content-[''] after:absolute after:right-[-1px] after:top-0 after:bottom-0 after:w-4 after:bg-gradient-to-r after:from-slate-200/50 after:to-transparent">服务器序列号 (SN)</TableHead>
                    <TableHead className="min-w-[150px] font-bold text-slate-500 text-[10px] uppercase tracking-widest pl-6 border-b border-slate-200">所属套餐</TableHead>
                    <TableHead className="min-w-[200px] font-bold text-slate-500 text-[10px] uppercase tracking-widest pl-6 border-b border-slate-200">具体机型</TableHead>

                    {SLOT_COLUMNS.map((col) => (
                      <TableHead key={col.key} className="min-w-[100px] text-center border-b border-slate-200">
                        <div className="flex flex-col items-center gap-1 py-4">
                          <col.icon className={`w-3.5 h-3.5 ${col.color}`} />
                          <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">{col.label}</span>
                        </div>
                      </TableHead>
                    ))}

                    <TableHead className="min-w-[150px] border-b border-slate-200 font-bold text-slate-500 text-[10px] uppercase tracking-widest text-center">最后更新日期</TableHead>
                    <TableHead className="sticky right-0 z-40 bg-slate-50 border-b border-slate-200 w-32 font-bold text-slate-500 text-[10px] uppercase tracking-widest text-right pr-10 before:content-[''] before:absolute before:left-[-17px] before:top-0 before:bottom-0 before:w-4 before:bg-gradient-to-l before:from-slate-200/50 before:to-transparent before:border-r before:border-slate-200">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <AnimatePresence>
                    {data.filter(r => r.serverSN.includes(searchQuery)).map((record, idx) => (
                      <motion.tr
                        key={record.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="group border-b border-slate-100/80 last:border-0 hover:bg-slate-50/50 transition-colors"
                      >
                        <TableCell className="sticky left-0 z-30 transition-colors bg-inherit px-6 py-5 after:content-[''] after:absolute after:right-0 after:top-0 after:bottom-0 after:w-[1px] after:bg-slate-100/50">
                          <Checkbox 
                            checked={selectedIds.includes(record.id)}
                            onCheckedChange={() => toggleSelect(record.id)}
                          />
                        </TableCell>
                        <TableCell className="sticky left-12 z-30 bg-inherit text-slate-400 font-mono text-[11px] font-bold pl-4">
                          {record.id.toString().padStart(2, '0')}
                        </TableCell>
                        <TableCell className="sticky left-28 z-30 bg-inherit border-r border-slate-100/50 pl-4">
                          <span className="font-mono text-xs font-bold text-slate-700">{record.serverSN}</span>
                        </TableCell>
                        <TableCell className="pl-6"><Badge variant="secondary" className="font-bold text-[10px]">{record.serverPackage}</Badge></TableCell>
                        <TableCell className="pl-6"><span className="text-xs font-bold text-slate-600">{record.serverModel}</span></TableCell>
                        {SLOT_COLUMNS.map((col) => {
                          const count = record.slots[col.key as keyof typeof record.slots];
                          return (
                            <TableCell key={col.key} className="text-center font-bold text-sm">
                              {count > 0 ? count : <span className="text-slate-200">-</span>}
                            </TableCell>
                          );
                        })}
                        <TableCell className="text-center text-[10px] font-mono text-slate-400">{record.updateTime}</TableCell>
                        <TableCell className="sticky right-0 z-30 bg-inherit text-right pr-8">
                           <div className="flex items-center justify-end gap-2">
                             <Button variant="link" size="sm" className="text-xs font-bold text-indigo-600 h-auto p-0" onClick={() => handleEditRecord(record)}>编辑</Button>
                             <div className="w-[1px] h-3 bg-slate-200" />
                             <Button variant="link" size="sm" className="text-xs font-bold text-slate-400 h-auto p-0">详情</Button>
                           </div>
                        </TableCell>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </div>

      {/* 批量更新 Dialog */}
      <Dialog open={isBatchUpdateOpen} onOpenChange={(val) => {
        setIsBatchUpdateOpen(val);
        if(!val) setBatchStep(1);
      }}>
        <DialogContent className="sm:max-w-[960px] rounded-[32px] p-0 overflow-hidden border-none shadow-[0_32px_120px_-20px_rgba(79,70,229,0.3)] bg-white">
          <div className="absolute right-8 top-8 z-20">
            <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all backdrop-blur-md border border-white/20" onClick={() => setIsBatchUpdateOpen(false)}>
              <X className="w-5 h-5" />
            </Button>
          </div>
          
          <header className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 p-7 text-white relative overflow-hidden">
            {/* 装饰性元素 */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-20 -mt-20 blur-3xl" />
            
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-4">
                 <div className="px-3 py-1 bg-white/10 rounded-full text-[11px] font-black tracking-widest border border-white/20 backdrop-blur-xl shadow-inner uppercase">
                   资产同步控制台 <span className="text-indigo-200 ml-2">阶段 {batchStep} / 3</span>
                 </div>
                 {batchUpdateType === 'sn' && batchStep === 3 && (
                   <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-400/30 font-bold px-3 py-0 h-5 text-[10px]">自动跳过核对</Badge>
                 )}
              </div>
              <DialogHeader>
                <DialogTitle className="text-2xl font-black flex items-center gap-3 tracking-tighter leading-tight">
                  <div className="p-2 bg-white/10 rounded-xl backdrop-blur-md border border-white/20 shadow-lg">
                    <Edit3 className="w-6 h-6" />
                  </div>
                  批量同步配件槽位架构
                </DialogTitle>
                <DialogDescription className="text-indigo-100/70 text-sm font-medium mt-1.5 max-w-2xl">
                  {batchStep === 1 
                    ? '定义更新维度：精准定位您的基础设施资源，建立同步连接。' 
                    : batchStep === 2 
                    ? '资产审计：深度核查符合过滤条件的服务器资源清单，确保更新范围准确。' 
                    : '参数广播：将最新的配件槽位配置实时广播至全局目标设备。'
                  }
                </DialogDescription>
              </DialogHeader>
            </div>
          </header>

          <div className="px-10 py-8 min-h-[400px]">
             <AnimatePresence mode="wait">
               {batchStep === 1 ? (
                 <motion.div 
                   key="step1" 
                   initial={{ opacity: 0, y: 10 }} 
                   animate={{ opacity: 1, y: 0 }} 
                   exit={{ opacity: 0, y: -10 }} 
                   className="space-y-8"
                 >
                    <div className="space-y-4">
                       <div className="flex items-center justify-between px-1">
                         <label className="text-xs font-black text-slate-400 uppercase tracking-widest">第一步：选择过滤基准</label>
                         <span className="text-[11px] font-bold text-indigo-500 flex items-center gap-1.5"><AlertCircle className="w-3.5 h-3.5" /> 支持模糊匹配逻辑</span>
                       </div>
                       <div className="grid grid-cols-3 gap-5">
                         {[
                           {id:'sn', label:'按 SN 列表', icon:Search, color:'indigo', desc:'输入原始序列号清单'}, 
                           {id:'package', label:'按 所属套餐', icon:Package, color:'violet', desc:'同步特定等级套餐'}, 
                           {id:'model', label:'按 服务器机型', icon:ModelIcon, color:'blue', desc:'按硬件型号批量同步'}
                         ].map(opt => (
                           <button 
                             key={opt.id} 
                             onClick={() => setBatchUpdateType(opt.id as any)}
                             className={`group flex flex-col items-start p-5 rounded-[20px] border-2 transition-all gap-3 text-left relative overflow-hidden ${
                               batchUpdateType === opt.id 
                               ? 'border-indigo-600 bg-indigo-50/30' 
                               : 'border-slate-100 bg-slate-50/50 hover:border-slate-200 hover:bg-white'
                             }`}
                           >
                             <div className={`p-2.5 rounded-lg transition-all ${
                               batchUpdateType === opt.id 
                               ? 'bg-indigo-600 text-white shadow-lg' 
                               : 'bg-white text-slate-400 group-hover:text-slate-600 shadow-sm border border-slate-100'
                             }`}>
                               <opt.icon className="w-5 h-5" />
                             </div>
                             <div>
                               <span className={`text-sm font-black tracking-tight ${batchUpdateType === opt.id ? 'text-indigo-900' : 'text-slate-600'}`}>
                                 {opt.label}
                               </span>
                               <p className="text-[10px] font-bold text-slate-400 mt-0.5 line-clamp-1">{opt.desc}</p>
                             </div>
                             {batchUpdateType === opt.id && (
                               <motion.div layoutId="active-dot" className="absolute top-5 right-5 w-2 h-2 bg-indigo-600 rounded-full" />
                             )}
                           </button>
                         ))}
                       </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-dashed border-slate-200">
                       <div className="flex items-center justify-between px-1">
                          <label className="text-xs font-black text-slate-400 uppercase tracking-widest">
                            第二步：输入匹配内容 <span className="text-indigo-500 font-black ml-2">[{batchUpdateType === 'sn' ? '序列号' : batchUpdateType === 'package' ? '套餐' : '机型'}]</span>
                          </label>
                       </div>
                       <textarea 
                         rows={4}
                         className="w-full rounded-[20px] bg-slate-50 border-2 border-slate-100 p-6 font-mono text-sm focus:bg-white focus:ring-[8px] focus:ring-indigo-600/5 focus:border-indigo-600 outline-none transition-all resize-none shadow-inner"
                         placeholder={batchUpdateType === 'sn' ? "支持 Excel/Word 列表直接粘贴，自动识别换行或逗号..." : "根据业务需求输入具体的套餐名或机型关键词..."}
                         value={batchUpdateInput}
                         onChange={(e) => setBatchUpdateInput(e.target.value)}
                       />
                    </div>
                 </motion.div>
               ) : batchStep === 2 ? (
                 <motion.div 
                   key="step2" 
                   initial={{ opacity: 0, scale: 0.98 }} 
                   animate={{ opacity: 1, scale: 1 }} 
                   exit={{ opacity: 0, scale: 1.02 }} 
                   className="space-y-8"
                 >
                    <div className="flex items-center justify-between px-2">
                       <div className="flex flex-col">
                          <h3 className="text-xl font-black text-slate-800 tracking-tight">目标队列审查</h3>
                          <p className="text-sm font-medium text-slate-400">已为您检索到以下符合条件的在线资产</p>
                       </div>
                       <Button variant="outline" size="sm" onClick={generateTargetSNs} className="h-10 rounded-xl px-4 border-slate-200 font-bold text-indigo-600 gap-2 hover:bg-indigo-50 hover:border-indigo-100 transition-all">
                         <RefreshCw className="w-4 h-4" /> 重新检索关联数据
                       </Button>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 border-2 border-slate-50 rounded-[32px] p-2 bg-slate-50/30">
                        {targetSNs.length === 0 ? (
                          <div className="col-span-2 p-20 text-center flex flex-col items-center gap-4 bg-white rounded-[28px] border border-slate-100 shadow-sm">
                             <div className="p-5 bg-indigo-50 rounded-3xl"><Search className="w-10 h-10 text-indigo-200" /></div>
                             <div className="space-y-1">
                                <p className="text-lg font-black text-slate-800">暂无匹配的在线资产</p>
                                <p className="text-sm text-slate-400 font-medium">请确认第一步输入的条件是否准确，或服务器是否已录入系统。</p>
                             </div>
                          </div>
                        ) : (
                          targetSNs.map((sn, i) => (
                            <motion.div 
                              key={sn} 
                              initial={{ opacity: 0, y: 5 }} 
                              animate={{ opacity: 1, y: 0 }} 
                              transition={{ delay: i * 0.02 }}
                              className="p-5 bg-white rounded-[20px] flex items-center justify-between group hover:shadow-xl hover:shadow-slate-200/50 hover:border-indigo-100 border border-slate-100 transition-all"
                            >
                               <div className="flex items-center gap-4">
                                  <span className="text-xs font-black text-indigo-100 bg-indigo-600/5 w-8 h-8 rounded-lg flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">{i + 1}</span>
                                  <div className="flex flex-col">
                                     <span className="font-mono text-sm font-black text-slate-700">{sn}</span>
                                     <span className="text-[10px] font-bold text-emerald-500 uppercase flex items-center gap-1"><div className="w-1 h-1 rounded-full bg-emerald-500" /> 已授权</span>
                                  </div>
                               </div>
                               <Button 
                                 variant="ghost" 
                                 size="icon" 
                                 onClick={() => removeSN(sn)}
                                 className="h-10 w-10 p-0 rounded-xl hover:bg-rose-50 hover:text-rose-500 text-slate-300 transition-all active:scale-90"
                               >
                                 <Trash2 className="w-4 h-4" />
                               </Button>
                            </motion.div>
                          ))
                        )}
                    </div>
                    <div className="flex items-center justify-center gap-3 py-2">
                       <AlertCircle className="w-4 h-4 text-amber-500" />
                       <p className="text-xs font-bold text-slate-400">核对清单无误后，点击右下方按钮进入最终参数配置页</p>
                    </div>
                 </motion.div>
               ) : (
                <motion.div 
                  key="step3" 
                  initial={{ opacity: 0, x: 20 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  className="space-y-8"
                >
                   <div className="flex items-center gap-5 p-6 bg-emerald-50/50 rounded-[28px] border-2 border-emerald-100/50 relative overflow-hidden group">
                       <div className="absolute right-0 top-0 w-32 h-full bg-emerald-500/5 -skew-x-12 translate-x-12 group-hover:translate-x-8 transition-transform duration-1000" />
                       <div className="p-4 bg-emerald-500 rounded-2xl shadow-lg shadow-emerald-200"><CheckSquare className="w-6 h-6 text-white" /></div>
                       <div>
                          <p className="text-xl font-black text-emerald-900 tracking-tight">即将同步至 {targetSNs.length} 台基础设施</p>
                          <p className="text-xs font-bold text-emerald-600 mt-0.5">Global Slot Asset Synchronization In Progress</p>
                       </div>
                   </div>
                   
                   <div className="grid grid-cols-3 gap-5">
                     {SLOT_COLUMNS.map(col => (
                       <div key={col.key} className="flex items-center justify-between p-5 rounded-[24px] bg-white border-2 border-slate-50 shadow-sm hover:border-indigo-100 hover:shadow-xl hover:shadow-indigo-100/20 transition-all group">
                          <div className="flex items-center gap-4">
                             <div className={`p-2.5 rounded-xl transition-transform group-hover:scale-110 ${col.bg}`}><col.icon className={`w-5 h-5 ${col.color}`} /></div>
                             <span className="text-sm font-black text-slate-600">{col.label}</span>
                          </div>
                          <Input 
                            type="number" 
                            className="w-20 h-11 font-black text-base text-right border-none bg-slate-50 focus:bg-white focus:ring-4 focus:ring-indigo-600/5 rounded-xl transition-all" 
                            value={batchSlots[col.key]} 
                            onChange={e => updateBatchSlotValue(col.key, e.target.value)} 
                          />
                       </div>
                     ))}
                   </div>

                   <div className="p-6 bg-slate-900 rounded-[28px] flex items-center justify-between border-4 border-white shadow-2xl">
                      <div className="flex items-center gap-4">
                        <Zap className="w-6 h-6 text-amber-400 fill-amber-400" />
                        <div>
                          <p className="text-white text-sm font-black tracking-tight">执行最终广播同步</p>
                          <p className="text-slate-500 text-[11px] font-bold">该操作将即时覆盖所有目标服务器的配件统计数值</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-slate-400 text-[10px] font-black uppercase">等待执行核准</span>
                        <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                      </div>
                   </div>
                </motion.div>
               )}
             </AnimatePresence>
          </div>

          <DialogFooter className="px-12 py-8 bg-slate-50 border-t border-slate-100 flex sm:justify-between items-center">
             <Button 
               variant="ghost" 
               className="font-black text-slate-400 hover:text-indigo-600 tracking-widest text-xs h-12 px-6 rounded-2xl transition-all" 
               onClick={() => {
                 if (batchStep === 3 && batchUpdateType === 'sn') {
                   setBatchStep(1);
                 } else if (batchStep > 1) {
                   setBatchStep(prev => (prev - 1) as any);
                 } else {
                   setIsBatchUpdateOpen(false);
                 }
               }}
             >
               {batchStep === 1 ? '取消操作' : '返回上一步'}
             </Button>

             {batchStep < 3 ? (
               <Button 
                disabled={!batchUpdateInput}
                className="bg-indigo-600 hover:bg-slate-900 h-14 px-10 rounded-[20px] font-black shadow-2xl shadow-indigo-200 transition-all group active:scale-95"
                onClick={() => {
                  if (batchStep === 1) {
                    generateTargetSNs();
                    if (batchUpdateType === 'sn') {
                      setBatchStep(3);
                    } else {
                      setBatchStep(2);
                    }
                  } else {
                    setBatchStep(prev => (prev + 1) as any);
                  }
                }}
              >
                保存并进入下一步
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-2 transition-transform" />
              </Button>
             ) : (
               <Button 
                className="bg-indigo-600 hover:bg-slate-900 h-14 px-12 rounded-[20px] font-black shadow-2xl shadow-indigo-200 transition-all active:scale-95" 
                onClick={handleBatchUpdateSubmit}
               >
                 确认广播同步至 {targetSNs.length} 台设备
               </Button>
             )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 单个编辑 Dialog */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-[600px] rounded-[32px] p-0 overflow-hidden border-none shadow-2xl bg-white">
          <header className="bg-slate-900 p-6 text-white relative">
             <div className="flex items-center gap-3">
               <div className="p-2 bg-indigo-500 rounded-xl">
                 <Edit3 className="w-5 h-5 text-white" />
               </div>
               <div>
                  <DialogTitle className="text-xl font-black tracking-tight">编辑设备槽位</DialogTitle>
                  <DialogDescription className="text-slate-400 text-xs font-bold mt-0.5">SN: {editingRecord?.serverSN}</DialogDescription>
               </div>
             </div>
             <Button variant="ghost" size="icon" className="absolute right-6 top-6 h-8 w-8 rounded-full hover:bg-white/10 text-white" onClick={() => setIsEditModalOpen(false)}>
               <X className="w-4 h-4" />
             </Button>
          </header>

          <div className="p-8">
             <div className="grid grid-cols-2 gap-4">
                {SLOT_COLUMNS.map(col => (
                  <div key={col.key} className="space-y-2">
                    <div className="flex items-center gap-2 pl-1">
                      <col.icon className={`w-3.5 h-3.5 ${col.color}`} />
                      <label className="text-[11px] font-black text-slate-500 uppercase tracking-wider">{col.label}</label>
                    </div>
                    <Input 
                      type="number"
                      className="h-12 rounded-xl border-slate-100 bg-slate-50/50 font-bold focus:bg-white transition-all"
                      value={editingRecord?.slots[col.key as keyof typeof editingRecord.slots] || 0}
                      onChange={(e) => updateEditSlotValue(col.key, e.target.value)}
                    />
                  </div>
                ))}
             </div>
          </div>

          <DialogFooter className="p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
             <Button variant="ghost" className="font-bold text-slate-400" onClick={() => setIsEditModalOpen(false)}>取消</Button>
             <Button className="bg-indigo-600 hover:bg-indigo-700 px-8 rounded-xl font-bold shadow-lg shadow-indigo-100" onClick={handleUpdateRecord}>
               保存修改
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 页脚简略版 */}
      <footer className="px-8 py-5 bg-white border-t border-slate-200 flex items-center justify-between z-30">
        <span className="text-xs font-bold text-slate-400">TOTAL: 322,672 RECORDS</span>
        <div className="flex gap-2">
           <Button variant="outline" size="sm" className="h-8 rounded-lg px-3 gap-2 border-slate-200 text-xs font-bold"><ChevronLeft className="w-4 h-4" /> 上一页</Button>
           <Button variant="outline" size="sm" className="h-8 rounded-lg px-3 gap-2 border-slate-200 text-xs font-bold">下一页 <ChevronRight className="w-4 h-4" /></Button>
        </div>
      </footer>
    </div>
  );
}
