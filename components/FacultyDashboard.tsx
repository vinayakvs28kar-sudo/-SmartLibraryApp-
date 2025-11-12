
import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, addDoc, serverTimestamp, query } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { db, auth } from '../firebase';
import { User, Book, IssuedBook, Update } from '../types';
import Card from './common/Card';
import Button from './common/Button';
import Modal from './common/Modal';
import Input from './common/Input';
import Spinner from './common/Spinner';

interface FacultyDashboardProps {
  user: User;
}

const FacultyDashboard: React.FC<FacultyDashboardProps> = ({ user }) => {
  const [issuedBooks, setIssuedBooks] = useState<IssuedBook[]>([]);
  const [updates, setUpdates] = useState<Update[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddBookModalOpen, setAddBookModalOpen] = useState(false);
  const [isPostUpdateModalOpen, setPostUpdateModalOpen] = useState(false);
  
  // States for Add Book form
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [quantity, setQuantity] = useState(1);

  // State for Post Update form
  const [updateContent, setUpdateContent] = useState('');

  useEffect(() => {
    const qIssuedBooks = query(collection(db, 'issuedBooks'));
    const unsubscribeIssuedBooks = onSnapshot(qIssuedBooks, (snapshot) => {
      const booksData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as IssuedBook));
      setIssuedBooks(booksData);
      setLoading(false);
    });

    const qUpdates = query(collection(db, 'updates'));
    const unsubscribeUpdates = onSnapshot(qUpdates, (snapshot) => {
      const updatesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Update)).sort((a,b) => b.timestamp.toMillis() - a.timestamp.toMillis());
      setUpdates(updatesData);
    });

    return () => {
      unsubscribeIssuedBooks();
      unsubscribeUpdates();
    };
  }, []);

  const handleAddBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !author || quantity <= 0) {
      alert("Please fill all fields correctly.");
      return;
    }
    try {
      await addDoc(collection(db, 'books'), {
        title,
        author,
        totalQuantity: quantity,
        availableQuantity: quantity,
      });
      setTitle('');
      setAuthor('');
      setQuantity(1);
      setAddBookModalOpen(false);
    } catch (error) {
      console.error("Error adding book: ", error);
    }
  };

  const handlePostUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!updateContent) return;
    try {
      await addDoc(collection(db, 'updates'), {
        content: updateContent,
        timestamp: serverTimestamp(),
      });
      setUpdateContent('');
      setPostUpdateModalOpen(false);
    } catch (error) {
      console.error("Error posting update: ", error);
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
          <p className="text-gray-400">Faculty Dashboard</p>
        </div>
        <div className="flex items-center gap-4">
          <Button onClick={() => setAddBookModalOpen(true)} variant="secondary">Add Book</Button>
          <Button onClick={() => setPostUpdateModalOpen(true)}>Post Update</Button>
          <Button onClick={() => signOut(auth)} variant="danger">Logout</Button>
        </div>
      </header>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Issued Books Section */}
        <div className="lg:col-span-3">
          <Card>
            <h2 className="text-2xl font-semibold mb-4 text-cyan-300">Issued Books Overview</h2>
            {loading ? <Spinner /> : (
              <div className="overflow-x-auto">
                {issuedBooks.length > 0 ? (
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-white/20">
                        <th className="p-2">Student Name</th>
                        <th className="p-2">Book Title</th>
                        <th className="p-2">Issue Date</th>
                        <th className="p-2">Due Date</th>
                        <th className="p-2">Overdue</th>
                        <th className="p-2">Fine</th>
                      </tr>
                    </thead>
                    <tbody>
                      {issuedBooks.map(book => {
                        const issueDate = book.issueDate?.toDate();
                        const dueDate = book.dueDate.toDate();
                        const { days, fine } = calculateFine(dueDate);
                        return (
                          <tr key={book.id} className="border-b border-white/30 last:border-b-0">
                            <td className="p-2">{book.studentName}</td>
                            <td className="p-2">{book.bookTitle}</td>
                            <td className="p-2">{issueDate?.toLocaleDateString() || '...'}</td>
                            <td className={`p-2 ${days > 0 ? 'text-red-400' : ''}`}>{dueDate.toLocaleDateString()}</td>
                            <td className={`p-2 ${days > 0 ? 'text-red-400' : ''}`}>{days} days</td>
                            <td className={`p-2 ${fine > 0 ? 'text-red-400' : ''}`}>₹{fine}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                ) : <p className="text-gray-400">No books are currently issued.</p>}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Add Book Modal */}
      <Modal isOpen={isAddBookModalOpen} onClose={() => setAddBookModalOpen(false)} title="Add New Book">
        <form onSubmit={handleAddBook} className="space-y-4">
          <Input id="title" label="Book Title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <Input id="author" label="Author" type="text" value={author} onChange={(e) => setAuthor(e.target.value)} required />
          <Input id="quantity" label="Quantity" type="number" value={quantity} onChange={(e) => setQuantity(parseInt(e.target.value))} min="1" required />
          <div className="flex justify-end gap-4">
            <Button type="button" onClick={() => setAddBookModalOpen(false)} variant="danger">Cancel</Button>
            <Button type="submit" variant="primary">Add Book</Button>
          </div>
        </form>
      </Modal>

      {/* Post Update Modal */}
      <Modal isOpen={isPostUpdateModalOpen} onClose={() => setPostUpdateModalOpen(false)} title="Post a New Update">
        <form onSubmit={handlePostUpdate} className="space-y-4">
          <textarea
            value={updateContent}
            onChange={(e) => setUpdateContent(e.target.value)}
            placeholder="Type your announcement here..."
            className="w-full h-32 p-3 bg-white/10 rounded-lg border border-white/20 focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-colors duration-300 outline-none"
            required
          ></textarea>
          <div className="flex justify-end gap-4">
            <Button type="button" onClick={() => setPostUpdateModalOpen(false)} variant="danger">Cancel</Button>
            <Button type="submit" variant="primary">Post Update</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default FacultyDashboard;
