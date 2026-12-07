export interface ItemReporte {
  nombre: string;
  cantidad: number;
  monto: number;
}

export interface Reporte {
  periodo: string;
  totalCitas: number;
  porEstado: ItemReporte[];
  porEspecialidad: ItemReporte[];
  porMedico: ItemReporte[];
  porMetodo: ItemReporte[];
  cobrado: number;
  porCobrar: number;
}
