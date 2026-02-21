import { Component, signal } from '@angular/core';
import { UsernameCheckerComponent } from './components/username-checker/username-checker.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [UsernameCheckerComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('User Availability Checker');
}
