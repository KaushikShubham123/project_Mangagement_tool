import { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { setFilters } from '../../store/slices/taskSlice';
import { useDebounce } from '../../hooks/useDebounce';

const SearchBar = ({ placeholder = 'Search tasks...' }) => {
  const dispatch = useDispatch();
  const [value, setValue] = useState('');
  const debouncedValue = useDebounce(value, 350);

  useEffect(() => {
    dispatch(setFilters({ q: debouncedValue }));
  }, [debouncedValue, dispatch]);

  return (
    <div className="relative flex-1 max-w-xs">
      <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="input pl-9 pr-4"
        placeholder={placeholder}
      />
    </div>
  );
};

export default SearchBar;
