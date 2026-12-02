import { useContext } from "react";
import { ChannelContext } from "../../Context/ChannelContext";
import Messages from "../ChannelMessages/Messages.jsx";
import MessageInput from "../MessageInput/MessageInput.jsx";
import "./Channel.css"
import { Link, useNavigate, useParams } from "react-router";
import useRequest from "../../hooks/useRequest.jsx";
import { deleteChannel } from "../../services/channelService.js";
import { WorkspaceContext } from "../../Context/WorkspaceContext.jsx";

export default function Channel() {
    const { channel_response, channel_error, channel_loading } = useContext(ChannelContext)
    const { workspace_response } = useContext(WorkspaceContext)
    const { workspace_id, channel_id } = useParams()
    const { response, error, loading, sendRequest } = useRequest()
    const navigate = useNavigate()
    const user_role = workspace_response?.data?.membership?.rol

    async function handleDelete() {
        const confirm_delete_channel = window.confirm('¿Estás seguro de que querés eliminar este canal?')
        if (confirm_delete_channel === true) {
            const response = await sendRequest(
                () => deleteChannel(workspace_id, channel_id)
            )
            if (response && response.ok) {
                navigate(`/workspace/${workspace_id}`)
            }
        }
    }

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
            {(user_role === 'admin' || user_role === 'owner') && (
                <div className="tools-container">
                    <Link to={`/workspace/${workspace_id}/${channel_id}/edit`} data-tooltip='Editar Channel'>
                        <span className="material-symbols-outlined">
                            edit
                        </span>
                    </Link>

                    <button onClick={handleDelete} data-tooltip='Eliminar Channel'>
                        <span className="material-symbols-outlined">
                            delete
                        </span>
                    </button>
                </div>
            )}
        </div>
        <hr />
        <Messages />
        <MessageInput />
    </div>

}