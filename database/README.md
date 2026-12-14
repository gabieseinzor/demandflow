```bash
# pour lister les container 
docker ps 

# pour lister tous les containers ( container running et à l'arret)
docker ps -a 

docker container prune

# pour stop un container 
docker stop <id-container ou nom-container>

# pour supprimer un container
docker rm <id-container ou nom-container> 

# pour lancer un docker compose
docker compose up 

# pour lancer un service en particulier
docker compose up <nom du service> # ex: docker compose up db

# pour supprimer tous les services demarrer avec docker compose
docker compose down 


docker volume ls

```