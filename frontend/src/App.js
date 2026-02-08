import './App.css';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './Components/Login';
import SignUp from './Components/SignUp';
import CreateMeetings from './Components/CreateMeetings';
import UpcomingMeetings from './Components/UpcomingMeetings';

const App = () => {
    return(
        <>
            <Router>
                <Routes>
                    <Route path='/' element={<Login />} />
                    <Route path='/signup' element={<SignUp />} />
                    <Route path='/create-meeting' element={<CreateMeetings />} />
                    <Route path='/upcoming-meeting' element={<UpcomingMeetings />} />
                </Routes>
            </Router>
        </>
    )
}

export default App;
