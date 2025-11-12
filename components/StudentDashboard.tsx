
import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, doc, updateDoc, addDoc, deleteDoc, serverTimestamp, getDoc, runTransaction } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { db, auth } from '../firebase';
import { User, Book, IssuedBook, Update } from '../types';
import Card from './common/Card';
import Button from './common/Button';
import Spinner from './common/Spinner';

interface StudentDashboardProps {
  user: User;
}

const StudentDashboard: React.FC<StudentDashboardProps> = ({ user }) => {
  const [availableBooks, setAvailableBooks] = useState<Book[]>([]);
  const [myBooks, setMyBooks] = useState<IssuedBook[]>([]);
  const [updates, setUpdates] = useState<Update[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const qBooks = query(collection(db, 'books'), where('availableQuantity', '>', 0));
    const unsubscribeBooks = onSnapshot(qBooks, (snapshot) => {
      const booksData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Book));
      setAvailableBooks(booksData);
      setLoading(false);
    });

    const qMyBooks = query(collection(db, 'issuedBooks'), where('studentId', '==', user.uid));
    const unsubscribeMyBooks = onSnapshot(qMyBooks, (snapshot) => {
      const myBooksData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as IssuedBook));
      setMyBooks(myBooksData);
    });

    const qUpdates = query(collection(db, 'updates'));
    const unsubscribeUpdates = onSnapshot(qUpdates, (snapshot) => {
      const updatesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Update)).sort((a,b) => b.timestamp.toMillis() - a.timestamp.toMillis());
      setUpdates(updatesData);
    });

    return () => {
      unsubscribeBooks();
      unsubscribeMyBooks();
      unsubscribeUpdates();
    };
  }, [user.uid]);

  const handleBorrow = async (book: Book) => {
    try {
      await runTransaction(db, async (transaction) => {
        const bookRef = doc(db, 'books', book.id);
        const bookDoc = await transaction.get(bookRef);
        if (!bookDoc.exists() || bookDoc.data().availableQuantity <= 0) {
          throw new Error("Book is no longer available.");
        }
        
        transaction.update(bookRef, { availableQuantity: bookDoc.data().availableQuantity - 1 });

        const issuedBooksRef = collection(db, 'issuedBooks');
        const issueDate = new Date();
        const dueDate = new Date();
        dueDate.setDate(issueDate.getDate() + 14); // 14 days due date

        transaction.set(doc(issuedBooksRef), {
          bookId: book.id,
          bookTitle: book.title,
          studentId: user.uid,
          studentName: user.name,
          issueDate: serverTimestamp(),
          dueDate: dueDate
        });
      });
    } catch (error) {
      console.error("Error borrowing book: ", error);
      alert("Failed to borrow book. It might no longer be available.");
    }
  };

  const handleReturn = async (issuedBook: IssuedBook) => {
     try {
      await runTransaction(db, async (transaction) => {
        const bookRef = doc(db, 'books', issuedBook.bookId);
        const issuedBookRef = doc(db, 'issuedBooks', issuedBook.id);

        const bookDoc = await transaction.get(bookRef);
        if (!bookDoc.exists()) {
          throw new Error("Original book record not found.");
        }

        transaction.update(bookRef, { availableQuantity: bookDoc.data().availableQuantity + 1 });
        transaction.delete(issuedBookRef);
      });
    } catch (error) {
      console.error("Error returning book: ", error);
      alert("Failed to return book.");
    }
  };
  
  const calculateFine = (dueDate: Date) => {
    const today = new Date();
    if (today <= dueDate) return { days: 0, fine: 0 };
    const diffTime = today.getTime() - dueDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return { days: diffDays, fine: diffDays * 1 }; // ₹1 per day
  };

  return (
    <div className="p-4 md:p-8">
      <header className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-cyan-300">Welcome, {user.name}</h1>
          <p className="text-gray-400">Student Dashboard</p>
        </div>
        <Button onClick={() => signOut(auth)} variant="danger">Logout</Button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* My Books Section */}
        <div className="lg:col-span-2">
          <Card>
            <h2 className="text-2xl font-semibold mb-4 text-cyan-300">My Books</h2>
            <div className="overflow-x-auto">
              {myBooks.length > 0 ? (
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-white/20">
                      <th className="p-2">Title</th>
                      <th className="p-2">Due Date</th>
                      <th className="p-2">Overdue</th>
                      <th className="p-2">Fine</th>
                      <th className="p-2">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myBooks.map(book => {
                      const dueDate = book.dueDate.toDate();
                      const { days, fine } = calculateFine(dueDate);
                      return (
                        <tr key={book.id} className="border-b border-white/30 last:border-b-0">
                          <td className="p-2">{book.bookTitle}</td>
                          <td className={`p-2 ${days > 0 ? 'text-red-400' : ''}`}>{dueDate.toLocaleDateString()}</td>
                          <td className={`p-2 ${days > 0 ? 'text-red-400' : ''}`}>{days} days</td>
                          <td className={`p-2 ${fine > 0 ? 'text-red-400' : ''}`}>₹{fine}</td>
                          {/* Fix: Removed invalid 'size' prop from Button component. */}
                          <td className="p-2"><Button onClick={() => handleReturn(book)} className="px-3 py-1 text-sm">Return</Button></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              ) : <p className="text-gray-400">You have not borrowed any books.</p>}
            </div>
          </Card>
        </div>

        {/* Updates Section */}
        <div className="lg:col-span-1">
          <Card className="max-h-[500px] flex flex-col">
            <h2 className="text-2xl font-semibold mb-4 text-cyan-300">Updates & Circulars</h2>
            <div className="overflow-y-auto space-y-4">
              {updates.length > 0 ? updates.map(update => (
                <div key={update.id} className="p-3 bg-white/5 rounded-lg">
                  <p className="text-gray-200">{update.content}</p>
                  <p className="text-xs text-gray-500 mt-1">{update.timestamp?.toDate().toLocaleString()}</p>
                </div>
              )) : <p className="text-gray-400">No new updates.</p>}
            </div>
          </Card>
        </div>

        {/* Available Books Section */}
        <div className="lg:col-span-3">
          <Card>
            <h2 className="text-2xl font-semibold mb-4 text-cyan-300">Available Books</h2>
            {loading ? <Spinner /> : (
              <div className="overflow-x-auto">
                {availableBooks.length > 0 ? (
                   <table className="w-full text-left">
                     <thead>
                       <tr className="border-b border-white/20">
                         <th className="p-2">Title</th>
                         <th className="p-2">Author</th>
                         <th className="p-2">Available</th>
                         <th className="p-2">Action</th>
                       </tr>
                     </thead>
                     <tbody>
                       {availableBooks.map(book => (
                         <tr key={book.id} className="border-b border-white/30 last:border-b-0">
                           <td className="p-2">{book.title}</td>
                           <td className="p-2">{book.author}</td>
                           <td className="p-2">{book.availableQuantity}</td>
                           <td className="p-2"><Button onClick={() => handleBorrow(book)} variant="secondary" className="px-3 py-1 text-sm">Borrow</Button></td>
                         </tr>
                       ))}
                     </tbody>
                   </table>
                ) : <p className="text-gray-400">No books are currently available.</p>}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
