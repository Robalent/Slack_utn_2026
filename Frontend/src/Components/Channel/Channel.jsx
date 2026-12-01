import { useContext } from "react";
import { ChannelContext } from "../../Context/ChannelContext";
import Messages from "../ChannelMessages/Messages.jsx";
import MessageInput from "../MessageInput/MessageInput.jsx";
import "./Channel.css"
import { Link, useParams } from "react-router";

export default function Channel() {
    const { channel_response, channel_error, channel_loading } = useContext(ChannelContext)
    const { workspace_id, channel_id } = useParams()

    if (channel_loading) {
        return <span className="channel channel--status">Cargando...</span>
    }
    else if (channel_error) {
        return <span className="channel channel--status">ERROR: {channel_error}</span>
    }
    else if (!channel_response) {
        return <span className="channel channel--status">No se pudo obtener el canal</span>
    }
    return <div className="channel">
        <div className="channel-info">
            <h2 className="channel-info-name">{channel_response.data.channel_selected.nombre}</h2>
            <div className="tools-container">
                <Link to={`/workspace/${workspace_id}/${channel_id}/edit`} data-tooltip='Editar Channel'><span className="material-symbols-outlined">
                    edit
                </span></Link>

                {/* <button onClick={handleDelete} data-tooltip='Eliminar Channel'><span className="material-symbols-outlined">
                delete
            </span></button> */}
            </div>
        </div>
        <hr />
        <Messages />
        <MessageInput />
    </div>

}