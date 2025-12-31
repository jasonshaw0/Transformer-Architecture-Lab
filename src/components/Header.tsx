import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Settings, Moon, Sun, BookOpen } from 'lucide-react';

interface HeaderProps {
    centerContent?: React.ReactNode;
}

export const Header: React.FC<HeaderProps> = ({ centerContent }) => {
    // Theme State - Initialize from localStorage or default to light
    const [theme, setTheme] = useState<'light' | 'dark'>(() => {
        return (localStorage.getItem('theme') as 'light' | 'dark') || 'light';
    });

    useEffect(() => {
        document.body.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }, [theme]);

    return (
        <header className="app-header z-50 relative">
            {/* Left: Brand */}
            <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                <div className="w-8 h-8 flex items-center justify-center font-bold text-lg rounded-lg bg-[var(--accent-color)] text-[var(--bg-app)] shadow-sm">
                    A
                </div>
                <div className="flex flex-col">
                    <span className="text-lg font-bold leading-none tracking-tight">ARCH LAB</span>
                    <span className="text-xs text-[var(--text-secondary)]">Exploring Tiny GPT</span>
                </div>
            </Link>

            {/* Center: Dynamic Content (Tab Switcher) */}
            <div className="flex-1 flex justify-center">
                {centerContent}
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-2">
                <Link to="/ml-101" className="btn-icon" title="ML 101 Documentation">
                    <BookOpen size={20} />
                </Link>
                <button
                    className="btn-icon"
                    onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                    title="Toggle Theme"
                >
                    {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                </button>
                <button className="btn-icon" title="Settings">
                    <Settings size={20} />
                </button>
            </div>
        </header>
    );
};
