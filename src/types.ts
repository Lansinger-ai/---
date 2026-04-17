export interface ServerSlots {
  CPU: number;
  '内存': number;
  '硬盘': number;
  'SSD': number;
  'NVME': number;
  'GPU': number;
  '网卡': number;
  'RAID/HBA': number;
}

export interface ServerComponentRecord {
  id: number;
  serverSN: string;
  serverPackage: string;
  serverModel: string;
  slots: ServerSlots;
  updateTime: string;
}
