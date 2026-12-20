import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-network-messages',
  imports: [FormsModule],
  templateUrl: './network-messages.html',
  styleUrl: './network-messages.css',
})
export class NetworkMessages {
 searchVal = signal('');

 openChat(){
  console.log('toggle chat open')
 }
}
