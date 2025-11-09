(function(){

window.filters.push({
	name : 'sepia',
	author : 'patcat',
	draw : function (canvas, context) {
	    // get the raw image data
		var imageData = context.getImageData(0, 0, canvas.width, canvas.height);
		var data = imageData.data;

        // ---------- Apply filter --------- //
        // Sepia uses a color matrix transformation
		for (var i = 0; i < data.length; i += 4) {
			var red = data[i];
            var green = data[i + 1];
            var blue = data[i + 2];

            // Apply sepia tone matrix
			data[i]     = Math.min(255, (red * 0.393) + (green * 0.769) + (blue * 0.189));
			data[i + 1] = Math.min(255, (red * 0.349) + (green * 0.686) + (blue * 0.168));
			data[i + 2] = Math.min(255, (red * 0.272) + (green * 0.534) + (blue * 0.131));
		}


        // paint the new data
		imageData.data = data;
		context.putImageData(imageData, 0, 0);
	}
});



}());