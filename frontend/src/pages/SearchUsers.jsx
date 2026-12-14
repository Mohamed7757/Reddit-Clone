import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router'
import Navbar from '../components/Navbar'
import './Users.css'
import { searchUsers } from '../api'

function SearchUsers() {

    const [searchParams, setSearchParams] = useSearchParams()
    const query = searchParams.get('q') || ''
    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        searchUsers(query).then((data) => {
            setUsers(data)
            setLoading(false)
        })
    }, [query])

    return (
        <div>
            <Navbar />

            <main className="page-content">
                <div className="user-card">
                    <h2>Search Users</h2>

                    <input
                        className="user-search-input"
                        type="text"
                        placeholder="Type a username"
                        value={query}
                        onChange={(e) => setSearchParams({ q: e.target.value })}
                    />

                    {loading ? (
                        <p className="muted-text">Searching...</p>
                    ) : (
                        <p className="muted-text">{users.length} user(s) found</p>
                    )}

                    <ul className="user-list">
                        {users.map((user) => (
                            <li key={user.id}>
                                <Link to={`/profile/${user.id}`}>u/{user.username}</Link>
                                <span>{user.bio || 'No bio yet'}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </main>
        </div>
    )
}

export default SearchUsers
