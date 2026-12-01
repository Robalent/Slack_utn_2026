import { useContext } from "react";
import { useNavigate, useParams } from "react-router";
import { ChannelContext } from "../../Context/ChannelContext";
import { useEffect } from "react";
import { updateChannel } from "../../services/channelService";
import EditChannelForm from "../../Components/EditChannelForm/EditChannelForm";
import useRequest from "../../hooks/useRequest";
import useForm from "../../hooks/useForm";

function EditChannelScreen() {
    const { workspace_id, channel_id } = useParams()
    const { channel_response, channel_error, channel_loading, reloadChannel } = useContext(ChannelContext)
    const initial_state = { name: '', description: '' }
    const { formState, handleChangeInput, setFormValues } = useForm(initial_state)
    const { response, error, loading, sendRequest } = useRequest()
    const navigate = useNavigate()

    useEffect(function () {
        if (channel_response) {
            const channel = channel_response.data.channel_selected

            setFormValues({
                name: channel.nombre,
                description: channel.descripcion
            })
        }
    }, [channel_response])

    async function handleSubmit(event) {
        event.preventDefault()
        const response = await sendRequest(
            () => updateChannel(formState.name, formState.description, channel_id, workspace_id)
        )

        if (response && response.ok) {
            reloadChannel()
            navigate(`/workspace/${workspace_id}/${channel_id}`)
        }
    }
    if (channel_loading) {
        return <span>Cargando...</span>
    }
    else if (channel_error) {
        return <span>ERROR: {channel_error}</span>
    }
    else if (!channel_response) {
        return <span>No se pudo obtener el Channel</span>
    }
    return(
        <EditChannelForm
        formState={formState}
        handleChangeInput={handleChangeInput}
        handleSubmit={handleSubmit}
        error={error}
        loading={loading}
        onCancel={() => navigate(`/workspace/${workspace_id}/${channel_id}`)}
        />
    )


}

export default EditChannelScreen