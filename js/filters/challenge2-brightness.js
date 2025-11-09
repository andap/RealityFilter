(function(){

window.filters.push({
	name : 'challenge2',
	author : 'workshop',
	draw : function (canvas, context) {
		var imageData = context.getImageData(0, 0, canvas.width, canvas.height);
		var data = imageData.data;

		// TODO: Make the image brighter by adding 30 to each RGB channel
		// Hint: Don't exceed 255

		context.putImageData(imageData, 0, 0);
	}
});

}());
