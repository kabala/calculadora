import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonFooter,
  IonInput,
  IonButton,
  IonBadge,
  IonNote,
  ToastController,
  ModalController,
} from '@ionic/angular';

import { HistorialPage } from '../historial/historial.page';
import type { Operacion } from '../historial/historial.page';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonFooter,
    IonInput,
    IonButton,
    IonBadge,
    IonNote,
  ],
})
export class HomePage {
  private toastCtrl = inject(ToastController);
  private modalCtrl = inject(ModalController);

  pantalla = signal('0');
  expresion = signal('');
  historial = signal<Operacion[]>([]);
  siguienteId = 1;

  valorAnterior: number | null = null;
  operador = '';
  esperandoSegundoNumero = false;

  agregarDigito(digito: string): void {
    const actual = this.pantalla();

    if (digito === '.') {
      if (this.esperandoSegundoNumero) {
        this.pantalla.set('0.');
        this.esperandoSegundoNumero = false;
        return;
      }
      if (!actual.includes('.')) {
        this.pantalla.set(actual + '.');
      }
      return;
    }

    if (actual === '0' || this.esperandoSegundoNumero) {
      this.pantalla.set(digito);
      this.esperandoSegundoNumero = false;
    } else {
      this.pantalla.set(actual + digito);
    }
  }

  borrarDigito(): void {
    if (this.esperandoSegundoNumero && this.operador !== '') {
      return;
    }
    this.esperandoSegundoNumero = false;

    const actual = this.pantalla();
    if (actual.length > 1) {
      const recortado = actual.slice(0, -1);
      this.pantalla.set(recortado === '-' ? '0' : recortado);
    } else {
      this.pantalla.set('0');
    }
  }

  borrarMemoria(): void {
    this.pantalla.set('0');
    this.valorAnterior = null;
    this.operador = '';
    this.esperandoSegundoNumero = false;
    this.expresion.set('');
    this.mostrarToast('Memoria borrada (CE)', 'warning');
  }

  seleccionarOperacion(op: string): void {
    if (this.valorAnterior !== null && this.operador !== '' && !this.esperandoSegundoNumero) {
      this.calcular();
    }

    this.valorAnterior = Number(this.pantalla());
    this.operador = op;
    this.esperandoSegundoNumero = true;
    this.expresion.set(`${this.valorAnterior} ${op}`);
  }

  calcular(): void {
    if (this.valorAnterior === null || this.operador === '') {
      return;
    }

    const a = this.valorAnterior;
    const b = Number(this.pantalla());
    let resultado = 0;

    if (this.operador === '+') {
      resultado = a + b;
    } else if (this.operador === '-') {
      resultado = a - b;
    } else if (this.operador === '*') {
      resultado = a * b;
    } else if (this.operador === '/') {
      if (b === 0) {
        this.mostrarToast('No se puede dividir para cero', 'danger');
        return;
      }
      resultado = a / b;
    } else if (this.operador === '^') {
      resultado = Math.pow(a, b);
    }

    if (!Number.isFinite(resultado)) {
      this.mostrarToast('Resultado fuera de rango', 'danger');
      return;
    }

    const limpio = Number(resultado.toFixed(8));
    const detalle = `${a} ${this.operador} ${b}`;

    this.guardarHistorial(detalle, String(limpio));
    this.expresion.set(`${detalle} =`);
    this.pantalla.set(String(limpio));
    this.valorAnterior = null;
    this.operador = '';
    this.esperandoSegundoNumero = true;
  }

  raizCuadrada(): void {
    const actual = Number(this.pantalla());
    if (actual < 0) {
      this.mostrarToast('No se puede calcular raíz de un número negativo', 'danger');
      return;
    }

    const limpio = Number(Math.sqrt(actual).toFixed(8));
    const detalle = `√(${actual})`;

    this.guardarHistorial(detalle, String(limpio));
    this.expresion.set(`${detalle} =`);
    this.pantalla.set(String(limpio));
    this.valorAnterior = null;
    this.operador = '';
    this.esperandoSegundoNumero = true;
    this.mostrarToast('Raíz cuadrada calculada', 'success');
  }

  guardarHistorial(detalle: string, resultado: string): void {
    const nueva: Operacion = {
      id: this.siguienteId++,
      detalle,
      resultado,
    };
    this.historial.update((lista) => [nueva, ...lista]);
  }

  async abrirHistorial(): Promise<void> {
    const modal = await this.modalCtrl.create({
      component: HistorialPage,
      componentProps: { historial: this.historial() },
    });
    await modal.present();

    const { data, role } = await modal.onWillDismiss();
    if (role === 'usar' && data !== null) {
      this.pantalla.set(String(data));
      this.esperandoSegundoNumero = false;
      this.mostrarToast('Resultado cargado del historial', 'success');
    } else if (role === 'limpiar') {
      this.historial.set([]);
      this.mostrarToast('Historial eliminado', 'warning');
    }
  }

  async mostrarToast(mensaje: string, color = 'success'): Promise<void> {
    const toast = await this.toastCtrl.create({
      message: mensaje,
      duration: 2000,
      position: 'bottom',
      color: color,
    });
    await toast.present();
  }
}
