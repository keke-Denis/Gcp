import './App.css'
import { LoginPage } from './features/auth/pages/LoginPage'
import { CandidateList } from './features/candidates/CandidateList'
import { useAuth } from './features/auth/hooks/useAuth'

const App = () => {
  const { isAuthenticated } = useAuth()

  if (isAuthenticated) {
    return <CandidateList />
  }

  return <LoginPage />
}

export default App