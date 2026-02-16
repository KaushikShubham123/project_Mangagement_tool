import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { boardApi } from '../../api/board.api';

export const fetchBoards = createAsyncThunk('boards/fetchAll', async (projectId, { rejectWithValue }) => {
  try {
    const { data } = await boardApi.getBoards(projectId);
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch boards');
  }
});

export const fetchBoard = createAsyncThunk('boards/fetchOne', async ({ projectId, boardId }, { rejectWithValue }) => {
  try {
    const { data } = await boardApi.getBoard(projectId, boardId);
    return data.data; // { board, tasks: { todo, in_progress, done } }
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch board');
  }
});

export const createBoard = createAsyncThunk('boards/create', async ({ projectId, data: boardData }, { rejectWithValue }) => {
  try {
    const { data } = await boardApi.createBoard(projectId, boardData);
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to create board');
  }
});

export const updateBoard = createAsyncThunk('boards/update', async ({ projectId, boardId, updates }, { rejectWithValue }) => {
  try {
    const { data } = await boardApi.updateBoard(projectId, boardId, updates);
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update board');
  }
});

export const deleteBoard = createAsyncThunk('boards/delete', async ({ projectId, boardId }, { rejectWithValue }) => {
  try {
    await boardApi.deleteBoard(projectId, boardId);
    return boardId;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to delete board');
  }
});

const boardSlice = createSlice({
  name: 'boards',
  initialState: {
    list: [],
    currentBoard: null, // { board, tasks: { todo, in_progress, done } }
    isLoading: false,
    error: null,
  },
  reducers: {
    clearCurrentBoard: (state) => { state.currentBoard = null; },
    // Optimistic update for drag-and-drop
    moveTaskOptimistic: (state, action) => {
      const { taskId, fromStatus, toStatus, toIndex } = action.payload;
      if (!state.currentBoard) return;

      const tasks = state.currentBoard.tasks;
      const taskIndex = tasks[fromStatus].findIndex((t) => t._id === taskId);
      if (taskIndex === -1) return;

      const [task] = tasks[fromStatus].splice(taskIndex, 1);
      task.status = toStatus;
      tasks[toStatus].splice(toIndex, 0, task);

      // Reorder: set order property
      tasks[toStatus].forEach((t, i) => { t.order = i; });
      if (fromStatus !== toStatus) {
        tasks[fromStatus].forEach((t, i) => { t.order = i; });
      }
    },
    // Revert optimistic update on API failure
    revertMoveTask: (state, action) => {
      const { taskId, fromStatus, toStatus, originalIndex } = action.payload;
      if (!state.currentBoard) return;
      const tasks = state.currentBoard.tasks;
      const taskIndex = tasks[toStatus].findIndex((t) => t._id === taskId);
      if (taskIndex === -1) return;
      const [task] = tasks[toStatus].splice(taskIndex, 1);
      task.status = fromStatus;
      tasks[fromStatus].splice(originalIndex, 0, task);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBoards.pending, (state) => { state.isLoading = true; })
      .addCase(fetchBoards.fulfilled, (state, action) => {
        state.isLoading = false;
        state.list = action.payload;
      })
      .addCase(fetchBoards.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchBoard.pending, (state) => { state.isLoading = true; })
      .addCase(fetchBoard.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentBoard = action.payload;
      })
      .addCase(fetchBoard.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(createBoard.fulfilled, (state, action) => {
        state.list.push(action.payload);
      })
      .addCase(updateBoard.fulfilled, (state, action) => {
        const idx = state.list.findIndex((b) => b._id === action.payload._id);
        if (idx !== -1) state.list[idx] = action.payload;
        if (state.currentBoard?.board._id === action.payload._id) {
          state.currentBoard.board = action.payload;
        }
      })
      .addCase(deleteBoard.fulfilled, (state, action) => {
        state.list = state.list.filter((b) => b._id !== action.payload);
        if (state.currentBoard?.board._id === action.payload) state.currentBoard = null;
      });
  },
});

export const { clearCurrentBoard, moveTaskOptimistic, revertMoveTask } = boardSlice.actions;
export default boardSlice.reducer;
