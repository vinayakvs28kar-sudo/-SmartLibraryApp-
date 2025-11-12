
import { Timestamp } from "firebase/firestore";

export interface User {
  uid: string;
  email: string | null;
  name: string;
  role: 'student' | 'faculty';
}

export interface Book {
  id: string;
  title: string;
  author: string;
  totalQuantity: number;
  availableQuantity: number;
}

export interface IssuedBook {
  id: string;
  bookId: string;
  bookTitle: string;
  studentId: string;
  studentName: string;
  issueDate: Timestamp;
  dueDate: Timestamp;
}

export interface Update {
  id: string;
  content: string;
  timestamp: Timestamp;
}
