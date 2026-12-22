import pathlib
from fastapi import HTTPException
from fastapi.responses import FileResponse
from starlette.staticfiles import StaticFiles
from . import config

class AssetFiles(StaticFiles):
    async def get_response(self,path,scope):
        response=await super().get_response(path,scope)
        if response.status_code==200:
            response.headers["Cache-Control"]="public, max-age=31536000, immutable"
        return response

def find_dist():
    if config.frontend_dist:
        return pathlib.Path(config.frontend_dist)
    return pathlib.Path(__file__).resolve().parents[2]/"frontend"/"dist"

def mount_frontend(app,dist):
    dist=pathlib.Path(dist).resolve()
    index=dist/"index.html"
    if not index.is_file():
        return False
    if (dist/"assets").is_dir():
        app.mount("/assets",AssetFiles(directory=str(dist/"assets")),name="assets")

    @app.get("/{path:path}",include_in_schema=False)
    def frontend(path:str):
        if path=="api" or path.startswith("api/"):
            raise HTTPException(404,"not found")
        candidate=(dist/path).resolve()
        if path and candidate.is_file() and dist in candidate.parents:
            return FileResponse(candidate)
        return FileResponse(index,headers={"Cache-Control":"no-cache"})

    return True
