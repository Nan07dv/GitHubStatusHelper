#Variables Universales
ADD = "git add"
RESTORE = "git restore --staged"
palabrasClave = ["modified", "new file", "newfile", "deleted"]

def formateoLinea(linea):
    """
        Formatea la linea de texto para quitarle espacios, saltos de linea, y
        palabras como modified, new file, etc. Permitiendo formar el comando.
        Input:
        linea (string): Linea de texto a formatear
        Output:
            regreso (string): Linea de texto formateada
    """
    linea = linea.replace("\n", "")
    linea = linea.replace(" ", "")
    linea = linea.replace("modified:", " ")
    linea = linea.replace("newfile:", " ")
    linea = linea.replace("deleted:", " ")
    return linea

def lineaContienePalabra(linea):
    statement = True
    for palabra in palabrasClave:
        statement = statement and (palabra not in linea)
    return statement

def construirComandoArchivo(file, modo, noFiles=20):
    """
        Construye el comando de git correspondiente al modo, usando solo 20 archivos
        a la vez. Y regresa las lineas de texto a pegar en la consola.
        Input:
        file (file): Texto
        modo (int): Indica si se realizara un git add con 0 o un git restore --staged con 1
        Output:
        regreso (string): Comando(s) a pegar en la consola.
    """
    cantidadArchivos = noFiles
    comando = ADD
    if modo == 1:
        comando = RESTORE

    regreso = comando

    contenido = []
        
    if lineaContienePalabra(file):
        return ""
    contenido = file.split("\n")

    cantidad = 0
    if contenido != []:
        for linea in contenido:
            if lineaContienePalabra(linea):
                continue
            
            linea = formateoLinea(linea)
            if cantidad >= cantidadArchivos:
                regreso = regreso + "\n" + comando
                cantidad = 0
            regreso = regreso + linea
            cantidad = cantidad + 1
    return regreso