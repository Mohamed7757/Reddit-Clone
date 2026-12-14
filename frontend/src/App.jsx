import { Routes, Route } from 'react-router'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Verify from './pages/Verify'
import GoogleSignIn from './pages/GoogleSignIn'
import Profile from './pages/Profile'
import SearchUsers from './pages/SearchUsers'


function App() {
    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/verify" element={<Verify />} />
            <Route path="/google" element={<GoogleSignIn />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/profile/:id" element={<Profile />} />
            <Route path="/search" element={<SearchUsers />} />
        </Routes>
    )
}

export default App
