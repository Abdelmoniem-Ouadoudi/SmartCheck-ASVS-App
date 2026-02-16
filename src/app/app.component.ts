import { Component } from '@angular/core';

/**
 * Root component - hosts the router outlet.
 */
@Component({
  selector: 'app-root',
  template: `<router-outlet></router-outlet>`,
  styles: []
})
export class AppComponent {
  title = 'OWASP ASVS Application';
}
