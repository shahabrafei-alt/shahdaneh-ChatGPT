
# Stage 1: Extract the source archive
FROM python:3.13-slim AS source

WORKDIR /workspace

COPY shahdaneh_step2.zip /tmp/shahdaneh_step2.zip

RUN python -c "import zipfile; zipfile.ZipFile('/tmp/shahdaneh_step2.zip').extractall('/workspace')"


# Stage 2: Build the ASP.NET Core API
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build

WORKDIR /src

COPY --from=source /workspace/shahdaneh_step2/shahdaneh/ ./

RUN dotnet restore apps/backend/Shahdaneh.Api/Shahdaneh.Api.csproj

RUN dotnet publish apps/backend/Shahdaneh.Api/Shahdaneh.Api.csproj \
    --configuration Release \
    --no-restore \
    --output /app/publish


# Stage 3: Run the API
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime

WORKDIR /app

COPY --from=build /app/publish/ ./

ENV ASPNETCORE_ENVIRONMENT=Production

EXPOSE 8080

ENTRYPOINT ["sh", "-c", "dotnet Shahdaneh.Api.dll --urls http://0.0.0.0:${PORT:-8080}"]
