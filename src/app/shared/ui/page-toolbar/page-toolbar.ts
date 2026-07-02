import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-page-toolbar',
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './page-toolbar.html',
  styleUrl: './page-toolbar.scss',
})
export class PageToolbar {
  readonly title = input('');
  readonly showSearch = input(true);
  readonly searchPlaceholder = input('Buscar');
  readonly searchTerm = input('');
  readonly showNewButton = input(true);
  readonly newButtonLabel = input('Nuevo');
  readonly searchChange = output<string>();
  readonly newClick = output<void>();
}
