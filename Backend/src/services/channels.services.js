import mongoose from "mongoose"
import channel_repository from "../repositories/channel.repository.js"
import ServerError from "../utils/error.util.js"
import workspace_repository from "../repositories/workspace.repository.js"
import messagechannel_repository from "../repositories/messageChannel.repository.js"

export async function getAllChannelsByWorkspaceId({ workspace_id }) {
    const channels = await channel_repository.getAllChannelsByWorkspaceId(workspace_id)

    return channels
}

export async function createChannel({ name, workspace_id, description }) {
    if (!name || !name.trim()) {
        throw new ServerError('El nombre es un campo obligatorio', 400)
    }

    const channel_created = await channel_repository.create(name, workspace_id, description)

    return channel_created
}

export async function getChannelById({ channel_id, workspace_id }) {
    if (!mongoose.isValidObjectId(channel_id)) {
        throw new ServerError('El ID del canal es incorrecto', 400)
    }

    const channel = await channel_repository.getById(channel_id)

    if (!channel) {
        throw new ServerError('No se ha encontrado el canal', 404)
    }

    if (channel.fk_id_espacio_trabajo.toString() !== workspace_id) {
        throw new ServerError('No se ha encontrado el canal', 404)
    }

    return channel
}

export async function updateChannel({ channel_id, workspace_id, name, description }) {
    const channel = await getChannelById({ channel_id, workspace_id })
    if (!name || !name.trim()) {
        throw new ServerError('nombre es un campo obligatorio', 400)
    }

    const channel_updated = await channel_repository.updateById(channel_id, { name: name, description: description })
    return channel_updated
}

export async function deleteChannel({channel_id, workspace_id}) {
    const channel = await getChannelById({channel_id, workspace_id})
    await messagechannel_repository.deleteAllMessagesByChannelId(channel_id)
    const deleted_channel = await channel_repository.deleteById(channel_id)

    return deleted_channel
}