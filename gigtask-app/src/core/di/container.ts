import { TaskLocalDataSource } from '@data/datasources/local/TaskLocalDataSource';
import { FirebaseAuthDataSource } from '@data/datasources/remote/FirebaseAuthDataSource';
import { FirestoreTaskDataSource } from '@data/datasources/remote/FirestoreTaskDataSource';
import { AuthRepositoryImpl } from '@data/repositories/AuthRepositoryImpl';
import { TaskRepositoryImpl } from '@data/repositories/TaskRepositoryImpl';
import { LoginUseCase } from '@domain/usecases/auth/LoginUseCase';
import { LogoutUseCase } from '@domain/usecases/auth/LogoutUseCase';
import { ObserveAuthStateUseCase } from '@domain/usecases/auth/ObserveAuthStateUseCase';
import { RegisterUseCase } from '@domain/usecases/auth/RegisterUseCase';
import { CreateTaskUseCase } from '@domain/usecases/tasks/CreateTaskUseCase';
import { DeleteTaskUseCase } from '@domain/usecases/tasks/DeleteTaskUseCase';
import { FilterAndSortTasksUseCase } from '@domain/usecases/tasks/FilterAndSortTasksUseCase';
import { GetTasksUseCase } from '@domain/usecases/tasks/GetTasksUseCase';
import { ToggleTaskCompletionUseCase } from '@domain/usecases/tasks/ToggleTaskCompletionUseCase';
import { UpdateTaskUseCase } from '@domain/usecases/tasks/UpdateTaskUseCase';

// Data Sources
const firebaseAuthDataSource = new FirebaseAuthDataSource();
const firestoreTaskDataSource = new FirestoreTaskDataSource();
const taskLocalDataSource = new TaskLocalDataSource();

// Repositories
export const authRepository = new AuthRepositoryImpl(firebaseAuthDataSource);
export const taskRepository = new TaskRepositoryImpl(firestoreTaskDataSource, taskLocalDataSource);

// Auth Use Cases
export const loginUseCase = new LoginUseCase(authRepository);
export const registerUseCase = new RegisterUseCase(authRepository);
export const logoutUseCase = new LogoutUseCase(authRepository);
export const observeAuthStateUseCase = new ObserveAuthStateUseCase(authRepository);

// Task Use Cases
export const getTasksUseCase = new GetTasksUseCase(taskRepository);
export const createTaskUseCase = new CreateTaskUseCase(taskRepository);
export const updateTaskUseCase = new UpdateTaskUseCase(taskRepository);
export const deleteTaskUseCase = new DeleteTaskUseCase(taskRepository);
export const toggleTaskCompletionUseCase = new ToggleTaskCompletionUseCase(taskRepository);
export const filterAndSortTasksUseCase = new FilterAndSortTasksUseCase();
