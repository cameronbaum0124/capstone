import { useEffect, useState } from "react";
import "./ListTrips.css"
import ArchiveTrip from "./ArchiveTrip"
import EditTrip from "./EditTrip"
import { Trash, Pencil } from 'lucide-react';
import { apiFetch } from "./api";


export default function ListTrips({dummy, triggerFetch}) {

    const [activeTrips, setActiveTrips] = useState([]); 
    const [archivedTrips, setArchivedTrips] = useState([]); 
    const [error, setError] = useState("");
    const [tripBeingEdited, setTripBeingEdited] = useState(null);

    console.log(tripBeingEdited)

    // on first page load, want to trigger this
    async function getTrips() {
        try {
            const res = await apiFetch("/api/active-trips");
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            setActiveTrips(await res.json());
            setError(null);
        } catch (e) {
            setError(e.message);
        }
    }

    async function getArchivedTrips() {
        try {
            const res = await apiFetch("/api/archived-trips");
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            setArchivedTrips(await res.json());
            setError(null);
        } catch (e) {
            setError(e.message);
        }
    }

    // when the page first loads, this issues the getTrips() function
    useEffect(() => {
        getTrips();
        getArchivedTrips();
    }, [dummy]);

    // function to display a trip's name
    function displayActiveTrips(trip) {
        return (
            <div key={`trip_${trip.id}`} className="trip_item">
                <div>{trip.name}</div>
                <div>{trip.location}</div>
                <Pencil className="button" onClick={() => setTripBeingEdited(tripBeingEdited === trip.id ? null : trip.id)} />
                { tripBeingEdited === trip.id && <EditTrip triggerFetch={triggerFetch} trip={trip}/>}
                <ArchiveTrip triggerFetch={triggerFetch} id={trip.id}/>
            </div>
        )
    }

    function displayArchivedTrips(trip) {
        return (
            <div key={`trip_${trip.id}`} className="trip_item">
                <div>{trip.name}</div>
                <div>{trip.location}</div>
                <Pencil className="button" onClick={() => setTripBeingEdited(tripBeingEdited === trip.id ? null : trip.id)} />
                { tripBeingEdited === trip.id && <EditTrip triggerFetch={triggerFetch} trip={trip}/>}
            </div>
        )
    }

    return (
        <div>
            <h1>Active Trips</h1>
            {activeTrips.map(displayActiveTrips)}
            <br />
            <h1>Archived Trips</h1>
            {archivedTrips.map(displayArchivedTrips)}
        </div>
    )
}