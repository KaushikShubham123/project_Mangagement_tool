import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { taskApi } from '../../api/task.api';
import { commentApi } from '../../api/comment.api';

export const fetchTask = createAsyncThunk('tasks/fetchOne', async ({ projectId, boardId, taskId }, { rejectWithValue }) => {
  try {
    const { data } = await taskApi.getTask(projectId, boardId, taskId);
    return data.data; // { task, comments }
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch task');
  }
});

export const createTask = createAsyncThunk('tasks/create', async ({ projectId, boardId, taskData }, { rejectWithValue }) => {
  try {
    const { data } = await taskApi.createTask(projectId, boardId, taskData);
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to create task');
  }
});

export const updateTask = createAsyncThunk('tasks/update', async ({ projectId, boardId, taskId, updates }, { rejectWithValue }) => {
  try {
    const { data } = await taskApi.updateTask(projectId, boardId, taskId, updates);
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update task');
  }
});

export const deleteTask = createAsyncThunk('tasks/delete', async ({ projectId, boardId, taskId }, { rejectWithValue }) => {
  try {
    await taskApi.deleteTask(projectId, boardId, taskId);
    return taskId;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to delete task');
  }
});

export const searchTasks = createAsyncThunk('tasks/search', async ({ projectId, params }, { rejectWithValue }) => {
  try {
    const { data } = await taskApi.searchTasks(projectId, params);
    return { results: data.data, pagination: data.pagination };
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Search failed');
  }
});

export const addComment = createAsyncThunk('tasks/addComment', async ({ taskId, body }, { rejectWithValue }) => {
  try {
    const { data } = await commentApi.createComment(taskId, { body });
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to add comment');
  }
});

export const deleteComment = createAsyncThunk('tasks/deleteComment', async ({ taskId, commentId }, { rejectWithValue }) => {
  try {
    await commentApi.deleteComment(taskId, commentId);
    return commentId;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to delete comment');
  }
});

const taskSlice = createSlice({
  name: 'tasks',
  initialState: {
    currentTask: null,   // { task, comments }
    searchResults: [],
    searchPagination: null,
    filters: {
      q: '',
      status: '',
      priority: '',
      assignedTo: '',
      dueBefore: '',
      dueAfter: '',
    },
    isLoading: false,
    isSaving: false,
    error: null,
  },
  reducers: {
    clearCurrentTask: (state) => { state.currentTask = null; },
    setFilters: (state, action) => { state.filters = { ...state.filters, ...action.payload }; },
    clearFilters: (state) => {
      state.filters = { q: '', status: '', priority: '', assignedTo: '', dueBefore: '', dueAfter: '' };
    },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTask.pending, (state) => { state.isLoading = true; })
      .addCase(fetchTask.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentTask = action.payload;
      })
      .addCase(fetchTask.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(updateTask.pending, (state) => { state.isSaving = true; })
      .addCase(updateTask.fulfilled, (state, action) => {
        state.isSaving = false;
        if (state.currentTask) {
          state.currentTask.task = action.payload;
        }
      })
      .addCase(updateTask.rejected, (state, action) => {
        state.isSaving = false;
        state.error = action.payload;
      })
      .addCase(searchTasks.pending, (state) => { state.isLoading = true; })
      .addCase(searchTasks.fulfilled, (state, action) => {
        state.isLoading = false;
        state.searchResults = action.payload.results;
        state.searchPagination = action.payload.pagination;
      })
      .addCase(searchTasks.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(addComment.fulfilled, (state, action) => {
        if (state.currentTask) {
          state.currentTask.comments.push(action.payload);
        }
      })
      .addCase(deleteComment.fulfilled, (state, action) => {
        if (state.currentTask) {
          state.currentTask.comments = state.currentTask.comments.filter(
            (c) => c._id !== action.payload
          );
        }
      });
  },
});

export const { clearCurrentTask, setFilters, clearFilters, clearError } = taskSlice.actions;
export default taskSlice.reducer;
