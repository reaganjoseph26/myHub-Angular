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
  //  openHistory = signal<Record<string, boolean>>({});
  openHistory = signal<boolean>(false);
  dummyMgs = [
    {
      msgId: 4,
      user: 24,
      text: 'hahahaha',
      recipient: 18,
      history: [
        {
          created: '1:00PM',
          createdBy: 24,
          text: 'No but I did fall.',
          parentId: 4,
        },
        {
          created: '12:55PM',
          createdBy: 18,
          text: 'Did you land the trick',
          parentId: 4,
        },
         {
          created: '11:55PM',
          createdBy: 18,
          text: 'Hey',
          parentId: 4,
        },
         {
          created: '11:56PM',
          createdBy: 18,
          text: 'burger',
          parentId: 4,
        },
         {
          created: '11:57PM',
          createdBy: 18,
          text: 'tset',
          parentId: 4,
        },
      ],
    },
    { msgId: 42, user: 9, text: 'So how was the interview', recipient: 18 },
    { msgId: 43, user: 2, text: 'I am so tired', recipient: 18 },
    { msgId: 44, user: 5, text: 'What your favorite food?', recipient: 18 },
    { msgId: 45, user: 75, text: 'whats upppppppp hubbbie', recipient: 18 },
  ];

  openChat(): void {
    this.openHistory.update((visible) => !visible);
  }

  // toggleReply(postId: string) {
  //   this.openReplies.update((prev) => {
  //     const isOpen = !prev[postId];

  //     // If we are opening the reply box for the first time, initialize its unique text state
  //     if (isOpen && this.replyTexts()[postId] === undefined) {
  //       this.replyTexts.update((texts) => ({ ...texts, [postId]: '' }));
  //     }

  //     return { ...prev, [postId]: isOpen };
  //   });
  // }
}
