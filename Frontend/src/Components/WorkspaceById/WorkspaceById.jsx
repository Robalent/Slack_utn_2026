import { Link, useNavigate, useParams } from "react-router"
import { WorkspaceContext } from "../../Context/WorkspaceContext"
import { useContext } from "react"
import useRequest from "../../hooks/useRequest"
import { deleteWorkspace } from "../../services/workspaceService.js"
import "./WorkspaceById.css"

export default function WorkspaceById() {
    const { workspace_id } = useParams()
    const { workspace_response, workspace_error, workspace_loading } = useContext(WorkspaceContext)
    const navigate = useNavigate()
    const { error, loading, sendRequest } = useRequest()
    const user_role = workspace_response?.data?.membership?.rol

    async function handleDelete() {
        const deleted_workspace = window.confirm('¿Estás seguro de que querés eliminar este workspace?')
        if (deleted_workspace === true) {
            const response = await sendRequest(
                () => deleteWorkspace(workspace_id)
            )
            if (response && response.ok) {
                navigate(`/home`)
            }
        }

    }

    if (workspace_loading) {
        return <span className="workspace-info workspace-info--status">Cargando...</span>
    }
    else if (workspace_error) {
        return <span className="workspace-info workspace-info--status">ERROR: {workspace_error}</span>
    }
    else if (!workspace_response) {
        return <span className="workspace-info workspace-info--status">No se pudo obtener el workspace</span>
    }
    return (
        <div className="workspace-info">
            <h2 className="workspace-info__name">{workspace_response.data.workspace_selected.nombre}</h2>

            {(user_role === 'admin' || user_role === 'owner') && (
                <div className="tools-container">
                    <Link to={`/workspace/${workspace_id}/edit`} data-tooltip='Editar Workspace'>
                        <span className="material-symbols-outlined">
                            edit
                        </span>
                    </Link>

                    <button onClick={handleDelete} data-tooltip='Eliminar Workspace'>
                        <span className="material-symbols-outlined">
                            delete
                        </span>
                    </button>
                </div>
            )}
        </div>
    )
}