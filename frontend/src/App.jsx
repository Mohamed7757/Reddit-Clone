import { Routes, Route } from 'react-router'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Verify from './pages/Verify'
import GoogleSignIn from './pages/GoogleSignIn'
import Profile from './pages/Profile'
import SearchUsers from './pages/SearchUsers'
import CommunityPage from './pages/CommunityPage'
import CreateCommunity from './pages/CreateCommunity'
import ExploreCommunities from './pages/ExploreCommunities'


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
            <Route path="/r/:name" element={<CommunityPage />} />
            <Route path="/create-community" element={<CreateCommunity />} />
            <Route path="/communities" element={<ExploreCommunities />} />
        </Routes>
    )
}

export default App
