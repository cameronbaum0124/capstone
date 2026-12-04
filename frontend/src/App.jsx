import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import CreateTrip from "./CreateTrip"
import ListTrips from "./ListTrips";
import Login from "./Login";
import Protected from "./Protected";

function Trips() {

  const [dummy, setDummy] = useState(0);

  // a dummy function to track fetching across files (so that the page updates on a load)
  function triggerFetch() {
    setDummy(dummy+1)
  }

  return(
    <div>
      <ListTrips dummy={dummy} triggerFetch={triggerFetch}/>
      <CreateTrip triggerFetch={triggerFetch}/>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Protected><Trips /></Protected>} />
    </Routes>
  );
}
