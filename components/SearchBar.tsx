
import React from 'react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const SearchBar: React.FC<SearchBarProps> = ({ value, onChange, placeholder }) => {
  return (
    <div className="relative group w-full">
      <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
        </svg>
      </div>
      
      <input 
        type="text"
        placeholder={placeholder || "Buscar producto..."}
        className="w-full pl-14 pr-12 py-4 bg-white rounded-full shadow-md shadow-slate-200/50 border border-slate-100 focus:ring-4 focus:ring-indigo-100/50 focus:border-indigo-300 focus:outline-none font-bold text-slate-700 placeholder-slate-300 transition-all text-sm"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />

      {value && (
        <button 
          type="button"
          onClick={() => onChange('')}
          className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-slate-300 hover:text-red-500 rounded-full hover:bg-red-50 active:scale-90 transition-all"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
          </svg>
        </button>
      )}
    </div>
  );
};

export default SearchBar;
