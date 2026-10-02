import Home from "./pages/Home";
import Login from "./pages/Login";
import Create from "./pages/Register";
import { Search } from "./pages/Search";
import EnquiryDetails from "./pages/EnquiryDetails";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import SignupDetails from "./pages/SignupDetails"
import "./styles/App.css";
import CustomerDashboard from "./customer/Dashboard"
import ProDashboard from "./pro/Dashboard"
import AdminDashboard from "./admin/Dashboard"
import Verification from "./pro/Verification"
import TradespersonProfilePage from "./pages/Profile"
import WriteReview from "./pages/WriteReview"
function App() {
  return (
    <>
      <BrowserRouter>
      {/* <Navbar /> */}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/Login" element={<Login />} />
          <Route path="/Create" element={<Create />} />
          <Route path="/Search" element={<Search />} />
          <Route path="/signup/details" element={<SignupDetails />} />
          
          <Route path="/dashboard" element={<CustomerDashboard />} />
          <Route
  path="/enquiries/:id"
  element={<EnquiryDetails />}
/>
          <Route path="/pro/dashboard" element={<ProDashboard />} />
          <Route path="/pro/verification" element={<Verification />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/profile/:id" element={<TradespersonProfilePage/>}/>
          <Route path="/reviews/create/:enquiryId" element={<WriteReview/>}/>
        </Routes>
        {/* <Footer/> */}
      </BrowserRouter>
    </>
  );
}

export default App;
