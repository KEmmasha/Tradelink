import { useState } from "react";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Create from "./pages/Register";
import { Search } from "./pages/Search";
import EnquiryDetails from "./pages/EnquiryDetails";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import SignupDetails from "./pages/SignupDetails"
import "./App.css";
import CustomerDashboard from "./customer/DashBoard"
import ProDashboard from "./pro/DashBoard"
import AdminDashboard from "./admin/Dashboard"
import Verification from "./pro/Verification"
import Navbar from "./components/ui/nav";
import Footer from "./components/ui/footer";
import TradespersonProfilePage from "./pages/Profile"
import WriteReview from "./pages/WriteReview"
function App() {
  const [count, setCount] = useState(0);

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
