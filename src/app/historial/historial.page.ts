import { Component, Input, inject } from '@angular/core';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonFooter,
  IonList,
  IonItem,
  IonLabel,
  IonNote,
  IonButton,
  ModalController,
} from '@ionic/angular';

export interface Operacion {
  id: number;
  detalle: string;
  resultado: string;
}

@Component({
  selector: 'app-historial',
  templateUrl: 'historial.page.html',
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonFooter,
    IonList,
    IonItem,
    IonLabel,
    IonNote,
    IonButton,
  ],
})
export class HistorialPage {
  private modalCtrl = inject(ModalController);

  @Input() historial: Operacion[] = [];

  usarResultado(resultado: string): void {
    this.modalCtrl.dismiss(resultado, 'usar');
  }

  limpiarHistorial(): void {
    this.modalCtrl.dismiss(null, 'limpiar');
  }

  cerrar(): void {
    this.modalCtrl.dismiss(null, 'cancel');
  }
}
