import React, { useState } from "react";
import { createStore } from "redux";
import { Provider, useDispatch, useSelector } from "react-redux";

// ---------------- Redux Setup ----------------
const initialState = {
  tasks: [],
  filter: "all", // all | done | not
};

const reducer = (state = initialState, action) => {
  switch (action.type) {
    case "ADD_TASK":
      return {
        ...state,
        tasks: [
          ...state.tasks,
          { id: Date.now(), description: action.payload, isDone: false },
        ],
      };
    case "TOGGLE_TASK":
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.payload ? { ...t, isDone: !t.isDone } : t
        ),
      };
    case "EDIT_TASK":
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.payload.id
            ? { ...t, description: action.payload.description }
            : t
        ),
      };
    case "SET_FILTER":
      return { ...state, filter: action.payload };
    default:
      return state;
  }
};

const store = createStore(reducer);

// ---------------- Components ----------------
const AddTask = () => {
  const [input, setInput] = useState("");
  const dispatch = useDispatch();

  const handleAdd = () => {
    if (input.trim()) {
      dispatch({ type: "ADD_TASK", payload: input });
      setInput("");
    }
  };

  return (
    <div>
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Add a task..."
      />
      <button onClick={handleAdd}>Add</button>
    </div>
  );
};

const Task = ({ task }) => {
  const dispatch = useDispatch();
  const [editMode, setEditMode] = useState(false);
  const [newDesc, setNewDesc] = useState(task.description);

  const handleEdit = () => {
    dispatch({ type: "EDIT_TASK", payload: { id: task.id, description: newDesc } });
    setEditMode(false);
  };

  return (
    <div style={{ margin: "5px 0" }}>
      <input
        type="checkbox"
        checked={task.isDone}
        onChange={() => dispatch({ type: "TOGGLE_TASK", payload: task.id })}
      />
      {editMode ? (
        <>
          <input value={newDesc} onChange={(e) => setNewDesc(e.target.value)} />
          <button onClick={handleEdit}>Save</button>
        </>
      ) : (
        <>
          <span style={{ textDecoration: task.isDone ? "line-through" : "none" }}>
            {task.description}
          </span>
          <button onClick={() => setEditMode(true)}>Edit</button>
        </>
      )}
    </div>
  );
};

const ListTask = () => {
  const { tasks, filter } = useSelector((state) => state);

  const filteredTasks = tasks.filter((t) => {
    if (filter === "done") return t.isDone;
    if (filter === "not") return !t.isDone;
    return true;
  });

  return (
    <div>
      {filteredTasks.map((task) => (
        <Task key={task.id} task={task} />
      ))}
    </div>
  );
};

const FilterButtons = () => {
  const dispatch = useDispatch();
  return (
    <div>
      <button onClick={() => dispatch({ type: "SET_FILTER", payload: "all" })}>
        All
      </button>
      <button onClick={() => dispatch({ type: "SET_FILTER", payload: "done" })}>
        Done
      </button>
      <button onClick={() => dispatch({ type: "SET_FILTER", payload: "not" })}>
        Not Done
      </button>
    </div>
  );
};

// ---------------- App ----------------
const App = () => (
  <Provider store={store}>
    <h2>Redux ToDo App</h2>
    <AddTask />
    <FilterButtons />
    <ListTask />
  </Provider>
);

export default App;
