import Items from "../dbschemas/Items.js";

export async function saveItemScanData(data) {
  const {itemId, element, hash, scannedAt} = data;
  const item = await Items.findById(itemId);
  if(!item) throw new Error("Item not found.");

  if(item.snapshot.hash !== hash) {
    return false;
  } else {
    item.snapshot = {element, hash, scannedAt},
    await item.save();
    return true;
  }
}