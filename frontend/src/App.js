import './App.css';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './Components/Login';
import SignUp from './Components/SignUp';
import CreateMeetings from './Components/CreateMeetings';
import UpcomingMeetings from './Components/UpcomingMeetings';
import UserDetails from './Components/UserDetails';
import ForgetPassword from './Components/ForgetPassword';
import ResetPassword from './Components/ResetPassword';

const App = () => {
    return(
        <>
            <Router>
                <Routes>
                    <Route path='/' element={<Login />} />
                    <Route path='/forgetpassword' element={<ForgetPassword />} />
                    <Route path='/reset-password/:token' element={<ResetPassword />} />
                    <Route path='/signup' element={<SignUp />} />
                    <Route path='/create-meeting' element={<CreateMeetings />} />
                    <Route path='/upcoming-meeting' element={<UpcomingMeetings />} />
                    <Route path='/user/:user_id' element={<UserDetails />} />
                </Routes>
            </Router>
        </>
    )
}

export default App;
