import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { User } from '../../services/interfaces/user';

@Component({
  selector: 'app-network-find-hubbies',
  imports: [FormsModule],
  templateUrl: './network-find-hubbies.html',
  styleUrl: './network-find-hubbies.css',
})
export class NetworkFindHubbies {
 searchVal = signal('');
 searchableUsers:User[] = [];
  // items = signal([
  //   { name: 'Test Jane', role: 'Angular Developer' },
  //   { name: 'Abby Die', role: 'Angular Developer' },
  // ]);
  // filteredItems = computed(() => {
  //   const query = this.searchVal().toLowerCase().trim();

  //   if (!query) return this.items();
  //   return this.items().filter((item) =>
  //     item.name.toLowerCase().includes(query),
  //   );
  // });
  
  filters = signal([
    { value: 'topDevs', label: 'Weeks Top Developer', checked: false },
    { value: 'seniorDevs', label: 'Senior Developers', checked: false },
    { value: 'angDevs', label: 'Angular Developers', checked: false },
  ]);
  showFilters = signal(false);
  toggleFilters() {
    this.showFilters.update((open) => !open);
  }

  applyFilters() {
    const activeFilters = this.filters()
      .filter((f) => f.checked)
      .map((f) => f.value);
    console.log('Selected filters:', activeFilters);
    // Add your filtering logic for your data array here
  }

  sendNetworkRequest(user: any) {
    console.log('sending a request for: ', user);
  }
}
