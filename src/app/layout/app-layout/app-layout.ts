import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ToastContainer } from '../../shared/ui/toast/toast-container';

interface NavItem {
  label: string;
  path: string;
}

@Component({
  selector: 'app-layout',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, ToastContainer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app-layout.html',
  styleUrl: './app-layout.scss',
})
export class AppLayout {
  protected readonly navItems: NavItem[] = [
    { label: 'Clientes', path: '/clientes' },
    { label: 'Cuentas', path: '/cuentas' },
    { label: 'Movimientos', path: '/movimientos' },
    { label: 'Reportes', path: '/reportes' },
  ];
}
