from fastapi import FastAPI, HTTPException
from Backend.procesamientoCadenas import construirComandoArchivo
from pydantic import BaseModel, Field
from typing import Literal

app = FastAPI(title="Creación Automática Comandos GIT (add y restore)")

class ContenidoArchivo(BaseModel):
    file : str
    modo : Literal[0, 1]
    noFiles : int = Field(default=20, ge=1, le=60)

@app.post("/api/construirComando")
def construirComando(peticion : ContenidoArchivo):
    return construirComandoArchivo(peticion.file, peticion.modo, peticion.noFiles)
