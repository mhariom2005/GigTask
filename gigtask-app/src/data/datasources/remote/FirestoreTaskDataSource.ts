import { getFirebaseDb } from '@core/config/firebase';
import { Task } from '@domain/entities/Task';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';

import { TaskMapper } from '../../models/TaskModel';

export class FirestoreTaskDataSource {
  private getUserTasksCollection(userId: string) {
    const db = getFirebaseDb();
    return collection(db, 'users', userId, 'tasks');
  }

  private getTaskDocRef(userId: string, taskId: string) {
    const db = getFirebaseDb();
    return doc(db, 'users', userId, 'tasks', taskId);
  }

  async getTasks(userId: string): Promise<Task[]> {
    const tasksQuery = query(this.getUserTasksCollection(userId), orderBy('dueDate', 'asc'));
    const snapshot = await getDocs(tasksQuery);
    return snapshot.docs.map((document) =>
      TaskMapper.fromRemote(document.id, userId, document.data() as Record<string, unknown>)
    );
  }

  async saveTask(userId: string, task: Task): Promise<void> {
    const dto = TaskMapper.toDTO(task);
    await setDoc(this.getTaskDocRef(userId, task.id), dto, { merge: true });
  }

  async deleteTask(userId: string, taskId: string): Promise<void> {
    await deleteDoc(this.getTaskDocRef(userId, taskId));
  }
}
