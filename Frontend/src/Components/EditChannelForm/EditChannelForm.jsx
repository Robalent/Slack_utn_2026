import { Button } from "../Form/Form"
import Message from "../../Components/Message/Message";

function EditChannelForm({ formState, handleChangeInput, handleSubmit, error, loading, onCancel }) {
    return (
        <div>
            <form onSubmit={handleSubmit}>
                <label htmlFor="name">Nuevo nombre:</label>
                <input type="text" name="name" id="name" className="form-field__label" maxLength={30} value={formState.name} onChange={handleChangeInput} />
                <p>{formState.name.length}/30 caracteres</p>

                <label htmlFor="description">Nueva descripción:</label>
                <textarea name="description" id="description" value={formState.description} onChange={handleChangeInput}></textarea>

                {
                    error && !loading &&
                    <Message type="error">
                        ERROR: {error}
                    </Message>
                }
                <Button type="submit" loading={loading}>
                    Editar Canal
                </Button>
                <Button className="exit-edit" type="button" onClick={onCancel}>Cancelar</Button>
            </form>
        </div>
    )
}

export default EditChannelForm